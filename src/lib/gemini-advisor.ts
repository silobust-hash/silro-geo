import type { DiagnosisResult, SuggestedPersona } from './types';

export const DEFAULT_GEMINI_MODEL = 'gemini-4-neon';

export interface ExpectedQuestionItem {
  question: string;
  coverage: '충분' | '부분' | '부족';
  gap: string;
}

export interface RoadmapPhase {
  phase: string;
  focus: string;
  tasks: string[];
}

export interface AiInsightData {
  executiveSummary: string;
  aiEntityPerception: string;
  missingEntityFacts: string[];
  recommendedTitle: string;
  recommendedDescription: string;
  metaReason: string;
  expectedQuestions: ExpectedQuestionItem[];
  roadmap30Days: RoadmapPhase[];
  tldrRewriteExample: string;
}

export interface AiInsightResult {
  status: 'ready' | 'unconfigured' | 'rate_limited' | 'error';
  model: string;
  thinkingLevel: 'low' | 'medium' | 'high';
  generatedAt?: string;
  cached?: boolean;
  data?: AiInsightData;
  notice?: string;
}

interface CacheEntry {
  expiresAt: number;
  result: AiInsightResult;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_AI_CALLS_PER_IP = 6;

const insightCache = new Map<string, CacheEntry>();
const ipCallLog = new Map<string, number[]>();

function isRateLimited(ip: string | null): boolean {
  if (!ip) return false;
  const now = Date.now();
  const recent = (ipCallLog.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_AI_CALLS_PER_IP) {
    ipCallLog.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipCallLog.set(ip, recent);
  return false;
}

function getPersonaLabel(persona?: SuggestedPersona | null): string {
  if (persona === 'hospital') return '병원·의원 (의료광고법 제56조 준수 필수)';
  if (persona === 'construction') return '건설·시공 (중처법·면허·실적 중심)';
  if (persona === 'sme') return '일반 중소기업·전문서비스';
  return '미지정 (본문 기반 자동 해석)';
}

function buildSystemInstruction(persona?: SuggestedPersona | null): string {
  const medicalRule =
    persona === 'hospital'
      ? '\n- 병원·의원 업종이므로 제안 문구에 "최고", "국내 1위", "유일", "100% 완치", "부작용 없음" 같은 의료광고법 위반 소지 표현을 절대 사용하지 마세요.'
      : '';

  return [
    '당신은 대한민국 박실로 공인노무사(한동노무법인)가 운영하는 SilroGEO의 AEO·GEO 전문 진단 분석가입니다.',
    '반드시 제공된 실측 데이터와 본문 발췌에만 근거하여 한국어로 간결하고 실무적인 JSON 진단 리포트를 작성하세요.',
    '엄격한 규칙:',
    '- 확인되지 않은 검색 순위, 트래픽, ChatGPT/Gemini/Perplexity 실제 추천 순위를 지어내지 마세요.',
    '- "1위 보장", "반드시 추천됩니다" 같은 과장 약속은 금지합니다.',
    '- 불필요한 영어 남용을 피하고 대표·원장·실무자가 바로 실행할 수 있는 문장으로 쓰세요.',
    '- 반드시 지정된 JSON 스키마만 출력하고 마크다운 코드펜스나 부가 설명을 붙이지 마세요.',
    medicalRule,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildUserPrompt(result: DiagnosisResult, bodyExcerpt: string): string {
  const persona = result.selectedPersona ?? result.suggestedPersona ?? null;
  const blockedBots = result.aiReadiness.crawlers
    .filter((c) => c.status === 'blocked')
    .map((c) => c.bot);

  const facts = {
    domain: result.displayDomain,
    finalUrl: result.finalUrl,
    industry: getPersonaLabel(persona),
    totalScore: result.totalScore,
    grade: result.grade,
    scoreBreakdown: result.scoreBreakdown,
    meta: {
      title: result.meta.title,
      description: result.meta.description,
      canonical: result.meta.canonical,
    },
    schemaTypes: result.schema.schemas.map((s) => s.type),
    sameAsCount: result.schema.sameAsUrls.length,
    aiReadiness: {
      robotsFound: result.aiReadiness.robotsFound,
      blockedBots,
      llmsTxtFound: result.aiReadiness.llmsTxtFound,
      ssrReadable: result.aiReadiness.ssrReadable,
      visibleTextLength: result.aiReadiness.visibleTextLength,
    },
    indexing: {
      isNoindex: result.indexing.isNoindex,
      sitemapFound: result.indexing.sitemapFound,
      sitemapUrlCount: result.indexing.sitemapUrlCount,
    },
    content: {
      wordCount: result.content.wordCount,
      questionHeadingCount: result.content.questionHeadingCount,
      hasFAQSection: result.content.hasFAQSection,
      hasTables: result.content.hasTables,
    },
    h1Text: result.semantic.h1Text,
    h2Samples: result.semantic.h2Samples,
    topIssues: result.topIssues.slice(0, 8),
    bodyExcerpt: bodyExcerpt.slice(0, 2400),
  };

  return `다음 실측 데이터를 바탕으로 AEO·GEO 심층 진단을 아래 JSON 형식으로만 반환하세요.

[실측 데이터]
${JSON.stringify(facts, null, 2)}

[출력 JSON 형식]
{
  "executiveSummary": "대표·실무자가 10초 안에 이해하는 현재 상태와 가장 시급한 과제 2~3문장",
  "aiEntityPerception": "현재 HTML 본문과 메타만 읽은 AI가 이 회사/기관을 어떻게 한 문장으로 요약·이해하는지",
  "missingEntityFacts": ["AI가 이 회사를 정확히 추천하기 위해 본문·스키마에 추가로 명시해야 할 사실 3~4개"],
  "recommendedTitle": "60자 이내 한국어 개선 title 태그 제안",
  "recommendedDescription": "150자 이내 한국어 개선 meta description 제안",
  "metaReason": "기존 태그 대비 무엇을 개선했는지 1~2문장",
  "expectedQuestions": [
    {
      "question": "잠재 고객이 ChatGPT·Perplexity·Gemini에 실제로 물을 구체적 한국어 질문",
      "coverage": "충분 또는 부분 또는 부족",
      "gap": "현재 페이지에서 부족하거나 보강할 핵심 정보 1문장"
    }
  ],
  "roadmap30Days": [
    {
      "phase": "1주차 (기반 정비)",
      "focus": "핵심 목표 한 줄",
      "tasks": ["구체적 실행 항목 2~3개"]
    },
    {
      "phase": "2~3주차 (구조·콘텐츠)",
      "focus": "핵심 목표 한 줄",
      "tasks": ["구체적 실행 항목 2~3개"]
    },
    {
      "phase": "4주차 (검증·확장)",
      "focus": "핵심 목표 한 줄",
      "tasks": ["구체적 실행 항목 2~3개"]
    }
  ],
  "tldrRewriteExample": "이 사이트 첫 화면이나 핵심 페이지 상단에 넣으면 AI 인용에 유리한 두괄식 소개 문단 2~3문장"
}

expectedQuestions는 반드시 5개, roadmap30Days는 반드시 3개 단계로 작성하세요.`;
}

function sanitizeInsightData(raw: unknown): AiInsightData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const str = (key: string) => (typeof obj[key] === 'string' ? obj[key].trim() : '');
  const executiveSummary = str('executiveSummary');
  const aiEntityPerception = str('aiEntityPerception');
  if (!executiveSummary || !aiEntityPerception) return null;

  const missingEntityFacts = Array.isArray(obj.missingEntityFacts)
    ? obj.missingEntityFacts.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 5)
    : [];

  const expectedQuestions: ExpectedQuestionItem[] = Array.isArray(obj.expectedQuestions)
    ? obj.expectedQuestions
        .map((item) => {
          if (!item || typeof item !== 'object') return null;
          const q = item as Record<string, unknown>;
          const question = typeof q.question === 'string' ? q.question.trim() : '';
          const gap = typeof q.gap === 'string' ? q.gap.trim() : '';
          const covRaw = typeof q.coverage === 'string' ? q.coverage.trim() : '부족';
          const coverage: '충분' | '부분' | '부족' =
            covRaw === '충분' || covRaw === '부분' || covRaw === '부족' ? covRaw : '부족';
          if (!question) return null;
          return { question, coverage, gap };
        })
        .filter((x): x is ExpectedQuestionItem => x !== null)
        .slice(0, 5)
    : [];

  const roadmap30Days: RoadmapPhase[] = Array.isArray(obj.roadmap30Days)
    ? obj.roadmap30Days
        .map((item) => {
          if (!item || typeof item !== 'object') return null;
          const r = item as Record<string, unknown>;
          const phase = typeof r.phase === 'string' ? r.phase.trim() : '';
          const focus = typeof r.focus === 'string' ? r.focus.trim() : '';
          const tasks = Array.isArray(r.tasks)
            ? r.tasks.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 4)
            : [];
          if (!phase || tasks.length === 0) return null;
          return { phase, focus, tasks };
        })
        .filter((x): x is RoadmapPhase => x !== null)
        .slice(0, 3)
    : [];

  return {
    executiveSummary,
    aiEntityPerception,
    missingEntityFacts,
    recommendedTitle: str('recommendedTitle'),
    recommendedDescription: str('recommendedDescription'),
    metaReason: str('metaReason'),
    expectedQuestions,
    roadmap30Days,
    tldrRewriteExample: str('tldrRewriteExample'),
  };
}

function parseJsonFromGeminiText(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export async function generateGeminiInsight(
  result: DiagnosisResult,
  bodyExcerpt: string,
  clientIp: string | null
): Promise<AiInsightResult> {
  const model = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const thinkingLevel: 'low' | 'medium' | 'high' = 'low';

  if (!apiKey) {
    return {
      status: 'unconfigured',
      model,
      thinkingLevel,
      notice:
        '현재 서버에 Gemini API 키(GEMINI_API_KEY)가 아직 연결되지 않아 기술·구조 7대 실측 진단만 먼저 표시했습니다.',
    };
  }

  const persona = result.selectedPersona ?? result.suggestedPersona ?? 'auto';
  const cacheKey = `${result.finalUrl}::${persona}::${model}`;
  const cached = insightCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.result, cached: true };
  }

  if (isRateLimited(clientIp)) {
    return {
      status: 'rate_limited',
      model,
      thinkingLevel,
      notice:
        '단시간에 많은 AI 심층 진단 요청이 접수되어 잠시 후 다시 이용하실 수 있습니다. 기술·구조 7대 실측 결과는 정상 표시됩니다.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemInstruction(result.selectedPersona ?? result.suggestedPersona) }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: buildUserPrompt(result, bodyExcerpt) }],
          },
        ],
        generationConfig: {
          thinkingConfig: {
            thinkingLevel,
          },
          responseMimeType: 'application/json',
          maxOutputTokens: 2400,
        },
      }),
    });
    clearTimeout(timer);

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.error(`[gemini-advisor] HTTP ${response.status} (${model}):`, errBody.slice(0, 300));
      return {
        status: 'error',
        model,
        thinkingLevel,
        notice: `Gemini 4 Neon(${model}) 응답을 받지 못해 기술·구조 실측 진단만 표시했습니다 (상태 ${response.status}).`,
      };
    }

    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };

    const parts = json.candidates?.[0]?.content?.parts || [];
    const outputText = parts
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text)
      .join('\n')
      .trim();

    if (!outputText) {
      return {
        status: 'error',
        model,
        thinkingLevel,
        notice: 'AI 심층 분석 응답이 비어 있어 기술·구조 실측 진단만 표시했습니다.',
      };
    }

    const parsed = parseJsonFromGeminiText(outputText);
    const data = sanitizeInsightData(parsed);

    if (!data) {
      return {
        status: 'error',
        model,
        thinkingLevel,
        notice: 'AI 심층 분석 형식을 해석하지 못해 기술·구조 실측 진단만 표시했습니다.',
      };
    }

    const readyResult: AiInsightResult = {
      status: 'ready',
      model,
      thinkingLevel,
      generatedAt: new Date().toISOString(),
      cached: false,
      data,
    };

    insightCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      result: readyResult,
    });

    return readyResult;
  } catch (err) {
    clearTimeout(timer);
    const isAbort = err instanceof Error && err.name === 'AbortError';
    console.error('[gemini-advisor] error:', err);
    return {
      status: 'error',
      model,
      thinkingLevel,
      notice: isAbort
        ? 'AI 심층 분석 응답 시간이 초과되어 기술·구조 실측 진단만 먼저 표시했습니다.'
        : 'AI 심층 분석 연결 중 일시적 오류가 발생해 기술·구조 실측 진단만 표시했습니다.',
    };
  }
}
