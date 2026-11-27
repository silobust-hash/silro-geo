import * as cheerio from 'cheerio';
import { domainToUnicode } from 'node:url';
import { detectPersona } from './persona-detector';
import type {
  AiReadinessAnalysis,
  ContentAnalysis,
  CrawlerCheck,
  CrawlerStatus,
  DiagnosisResult,
  EeatSignals,
  Grade,
  IndexingAnalysis,
  IndustryComplianceAlert,
  MetaAnalysis,
  PrioritizedAction,
  SchemaAnalysis,
  SchemaItem,
  ScoreBreakdown,
  SecurityAnalysis,
  SecurityHeadersCheck,
  SemanticAnalysis,
  SuggestedPersona,
} from './types';

const BOT_UA = 'Mozilla/5.0 (compatible; SilroGEO-Analyzer/2.0; +https://xn--hc0b21et01ao2a.com/diagnose)';
const BROWSER_FALLBACK_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const AI_BOTS: Array<{ bot: string; engine: string; role: string }> = [
  { bot: 'Googlebot', engine: 'Google 검색 · AI Overview', role: '구글 색인 및 AI 요약' },
  { bot: 'OAI-SearchBot', engine: 'ChatGPT 검색', role: 'ChatGPT 실시간 웹 인용' },
  { bot: 'GPTBot', engine: 'OpenAI (ChatGPT)', role: 'OpenAI 콘텐츠 수집' },
  { bot: 'ClaudeBot', engine: 'Anthropic (Claude)', role: 'Claude 웹 탐색·수집' },
  { bot: 'PerplexityBot', engine: 'Perplexity', role: 'Perplexity 답변 인용' },
  { bot: 'Google-Extended', engine: 'Google Gemini', role: 'Gemini 생성형 AI 활용' },
  { bot: 'Yeti', engine: '네이버 검색 · AI 브리핑', role: '네이버 색인 및 AI 브리핑' },
];

const MEDICAL_AD_RISK_TERMS = [
  '최고의 병원',
  '최고의 의원',
  '국내 최고',
  '국내 1위',
  '지역 1위',
  '유일한',
  '100% 완치',
  '완벽 완치',
  '부작용 없',
  '무조건 완치',
  '최초 개발',
  '압도적 1위',
];

interface FetchedPage {
  html: string;
  status: number;
  finalUrl: string;
  responseTimeMs: number;
  headers: Headers;
}

interface AuxTextFetch {
  found: boolean;
  url: string;
  text: string;
  status: number;
}

export function validateExternalUrl(rawInput: string): { ok: true; url: URL } | { ok: false; error: string } {
  let clean = rawInput.trim();
  if (!clean) {
    return { ok: false, error: 'URL을 입력해주세요.' };
  }
  if (!/^https?:\/\//i.test(clean)) {
    clean = `https://${clean}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    return { ok: false, error: '유효하지 않은 URL 형식입니다. 예: https://example.com' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'http 또는 https 주소만 진단할 수 있습니다.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    !host.includes('.') ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0' ||
    host.startsWith('127.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host.startsWith('[') ||
    host.includes(':')
  ) {
    return { ok: false, error: '외부에서 공개 접속 가능한 도메인 주소만 진단할 수 있습니다.' };
  }

  return { ok: true, url: parsed };
}

async function fetchPageWithFallback(url: string, timeout = 10000): Promise<FetchedPage> {
  const attempt = async (ua: string): Promise<FetchedPage> => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    const start = Date.now();
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': ua,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        redirect: 'follow',
      });
      const responseTimeMs = Date.now() - start;
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`) as Error & { status?: number };
        err.status = res.status;
        throw err;
      }
      if (contentType && !contentType.includes('text/') && !contentType.includes('xml') && !contentType.includes('html')) {
        throw new Error(`HTML 페이지가 아닙니다 (${contentType.split(';')[0]})`);
      }
      const html = await res.text();
      clearTimeout(id);
      return {
        html: html.slice(0, 1_500_000),
        status: res.status,
        finalUrl: res.url || url,
        responseTimeMs,
        headers: res.headers,
      };
    } catch (e) {
      clearTimeout(id);
      throw e;
    }
  };

  try {
    return await attempt(BOT_UA);
  } catch (err) {
    const status = (err as { status?: number })?.status;
    if (status === 403 || status === 406 || status === 429) {
      return await attempt(BROWSER_FALLBACK_UA);
    }
    throw err;
  }
}

async function fetchAuxText(url: string, timeout = 4500): Promise<AuxTextFetch> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': BOT_UA,
        Accept: 'text/plain,application/xml,text/xml,*/*;q=0.8',
      },
      redirect: 'follow',
    });
    clearTimeout(id);
    if (!res.ok) {
      return { found: false, url, text: '', status: res.status };
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const text = (await res.text()).slice(0, 400_000);
    // SPA 폴백 HTML이 200으로 떨어지는 오탐 방지
    const trimmed = text.trimStart().toLowerCase();
    const looksLikeHtml =
      contentType.includes('text/html') ||
      trimmed.startsWith('<!doctype html') ||
      trimmed.startsWith('<html');
    if (looksLikeHtml) {
      return { found: false, url, text: '', status: res.status };
    }
    return { found: text.trim().length > 0, url: res.url || url, text, status: res.status };
  } catch {
    clearTimeout(id);
    return { found: false, url, text: '', status: 0 };
  }
}

function parseRobotsForBots(robotsText: string, robotsFound: boolean): { crawlers: CrawlerCheck[]; sitemapUrls: string[] } {
  const sitemapUrls: string[] = [];
  if (!robotsFound) {
    return {
      crawlers: AI_BOTS.map((b) => ({
        ...b,
        status: 'no-robots' as CrawlerStatus,
        matchedRule: null,
      })),
      sitemapUrls,
    };
  }

  type Group = { agents: string[]; rules: Array<{ type: 'allow' | 'disallow'; path: string }> };
  const groups: Group[] = [];
  let current: Group | null = null;
  let seenRuleInGroup = false;

  for (const rawLine of robotsText.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx < 0) continue;
    const directive = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (directive === 'sitemap' && value) {
      sitemapUrls.push(value);
      continue;
    }

    if (directive === 'user-agent') {
      if (!current || seenRuleInGroup) {
        current = { agents: [value.toLowerCase()], rules: [] };
        groups.push(current);
        seenRuleInGroup = false;
      } else {
        current.agents.push(value.toLowerCase());
      }
    } else if ((directive === 'disallow' || directive === 'allow') && current) {
      seenRuleInGroup = true;
      current.rules.push({ type: directive, path: value });
    }
  }

  const evaluateBot = (botName: string): { status: CrawlerStatus; matchedRule: string | null } => {
    const lowerBot = botName.toLowerCase();
    const specificGroups = groups.filter((g) => g.agents.includes(lowerBot));
    const targetGroups =
      specificGroups.length > 0 ? specificGroups : groups.filter((g) => g.agents.includes('*'));

    if (targetGroups.length === 0) {
      return { status: 'allowed', matchedRule: '규칙 없음 (기본 허용)' };
    }

    // 루트('/') 접근 가능 여부 평가 (가장 긴 일치 경로 우선, 동일 길이는 Allow 우선)
    let bestMatch: { type: 'allow' | 'disallow'; path: string } | null = null;
    for (const g of targetGroups) {
      for (const r of g.rules) {
        if (!r.path) continue; // Disallow: (빈 값)은 차단 아님
        if (r.path === '/' || r.path === '/*') {
          if (
            !bestMatch ||
            r.path.length > bestMatch.path.length ||
            (r.path.length === bestMatch.path.length && r.type === 'allow')
          ) {
            bestMatch = r;
          }
        }
      }
    }

    if (bestMatch && bestMatch.type === 'disallow') {
      const scope = specificGroups.length > 0 ? `${botName}` : '*';
      return { status: 'blocked', matchedRule: `User-agent: ${scope} / Disallow: ${bestMatch.path}` };
    }
    const scope = specificGroups.length > 0 ? `${botName}` : '*';
    return {
      status: 'allowed',
      matchedRule: bestMatch ? `User-agent: ${scope} / Allow: ${bestMatch.path}` : `User-agent: ${scope} 허용`,
    };
  };

  const crawlers = AI_BOTS.map((b) => {
    const res = evaluateBot(b.bot);
    return { ...b, ...res };
  });

  return { crawlers, sitemapUrls };
}

function extractCleanBodyText(html: string): string {
  const $ = cheerio.load(html);
  $('script, style, noscript, svg, template, iframe').remove();
  return $('body').text().replace(/\s+/g, ' ').trim();
}

function analyzeMeta(html: string): MetaAnalysis {
  const $ = cheerio.load(html);
  const title = $('title').first().text().trim() || null;
  const description = $('meta[name="description"]').attr('content')?.trim() || null;
  const ogTitle = $('meta[property="og:title"]').attr('content')?.trim() || null;
  const ogDescription = $('meta[property="og:description"]').attr('content')?.trim() || null;
  const ogImage = $('meta[property="og:image"]').attr('content')?.trim() || null;
  const canonical = $('link[rel="canonical"]').attr('href')?.trim() || null;
  const htmlLang = $('html').attr('lang')?.trim() || null;
  const metaRobots = $('meta[name="robots"]').attr('content')?.trim() || null;
  const hasViewport = $('meta[name="viewport"]').length > 0;
  const hasCharset = $('meta[charset]').length > 0 || /charset=/i.test(html);

  const issues: string[] = [];
  const passes: string[] = [];
  let score = 0;

  if (title) {
    score += 3;
    passes.push(`title 태그 확인 (${title.length}자): "${title.slice(0, 45)}${title.length > 45 ? '…' : ''}"`);
    if (title.length >= 10 && title.length <= 60) {
      score += 2;
      passes.push('title 길이가 검색 스니펫 권장 범위(10~60자)에 맞습니다');
    } else if (title.length > 60) {
      issues.push(`title이 ${title.length}자로 깁니다 (60자 이내 권장)`);
    } else {
      issues.push(`title이 ${title.length}자로 너무 짧습니다 (핵심 업종·지역 포함 10~60자 권장)`);
    }
  } else {
    issues.push('title 태그가 없습니다');
  }

  if (description) {
    score += 3;
    passes.push(`meta description 확인 (${description.length}자)`);
    if (description.length >= 40 && description.length <= 160) {
      score += 1;
      passes.push('meta description 길이가 적절합니다 (40~160자)');
    } else if (description.length > 160) {
      issues.push(`meta description이 ${description.length}자로 깁니다 (160자 이내 권장)`);
    } else {
      issues.push(`meta description이 ${description.length}자로 짧습니다 (40~160자 권장)`);
    }
  } else {
    issues.push('meta description이 없습니다');
  }

  if (ogTitle) {
    score += 1;
    passes.push('Open Graph 제목(og:title) 설정됨');
  } else {
    issues.push('Open Graph 제목(og:title)이 없습니다');
  }

  if (ogDescription) {
    score += 1;
    passes.push('Open Graph 설명(og:description) 설정됨');
  } else {
    issues.push('Open Graph 설명(og:description)이 없습니다');
  }

  if (ogImage) {
    score += 1;
    passes.push('Open Graph 대표 이미지(og:image) 설정됨');
  } else {
    issues.push('Open Graph 대표 이미지(og:image)가 없습니다');
  }

  if (canonical) {
    score += 2;
    passes.push(`대표 URL(canonical) 선언됨: ${canonical}`);
  } else {
    issues.push('대표 URL(canonical) 태그가 없어 중복 페이지 신호가 분산될 수 있습니다');
  }

  if (hasViewport && hasCharset && htmlLang) {
    score += 1;
    passes.push(`기본 문서 속성 양호 (lang="${htmlLang}", viewport·charset 확인)`);
  } else {
    const missing: string[] = [];
    if (!hasViewport) missing.push('viewport');
    if (!hasCharset) missing.push('charset');
    if (!htmlLang) missing.push('html lang');
    issues.push(`기본 HTML 속성 누락: ${missing.join(', ')}`);
  }

  return {
    title,
    titleLength: title?.length || 0,
    description,
    descriptionLength: description?.length || 0,
    ogTitle,
    ogDescription,
    ogImage,
    canonical,
    htmlLang,
    metaRobots,
    hasViewport,
    hasCharset,
    score: Math.min(score, 15),
    maxScore: 15,
    issues,
    passes,
  };
}

function collectJsonLdNodes(node: unknown, out: Array<Record<string, unknown>>) {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdNodes(item, out);
    return;
  }
  if (typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    if (Array.isArray(obj['@graph'])) {
      collectJsonLdNodes(obj['@graph'], out);
    }
    if (obj['@type']) {
      out.push(obj);
    }
  }
}

function analyzeSchema(html: string): SchemaAnalysis {
  const $ = cheerio.load(html);
  const schemas: SchemaItem[] = [];
  const issues: string[] = [];
  const passes: string[] = [];
  const sameAsSet = new Set<string>();
  let parseErrorCount = 0;
  let richEntityFieldCount = 0;

  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).html()?.trim();
    if (!raw) return;
    try {
      const json = JSON.parse(raw);
      const nodes: Array<Record<string, unknown>> = [];
      collectJsonLdNodes(json, nodes);
      for (const item of nodes) {
        const typeVal = item['@type'];
        const type = Array.isArray(typeVal) ? typeVal.join(', ') : String(typeVal);
        const props = Object.keys(item);
        schemas.push({ type, properties: props });

        const sameAs = item['sameAs'];
        if (typeof sameAs === 'string' && sameAs.startsWith('http')) {
          sameAsSet.add(sameAs);
        } else if (Array.isArray(sameAs)) {
          for (const u of sameAs) {
            if (typeof u === 'string' && u.startsWith('http')) sameAsSet.add(u);
          }
        }

        for (const key of ['name', 'url', 'description', 'telephone', 'address', 'areaServed', 'knowsAbout']) {
          if (item[key]) richEntityFieldCount += 1;
        }
      }
    } catch {
      parseErrorCount += 1;
    }
  });

  const types = schemas.map((s) => s.type);
  const has = (patterns: string[]) =>
    types.some((t) => patterns.some((p) => t.toLowerCase().includes(p.toLowerCase())));

  const hasOrganization = has([
    'Organization',
    'LegalService',
    'LocalBusiness',
    'MedicalBusiness',
    'MedicalClinic',
    'Hospital',
    'ProfessionalService',
    'GeneralContractor',
    'Corporation',
  ]);
  const hasLocalBusiness = has([
    'LocalBusiness',
    'LegalService',
    'MedicalBusiness',
    'MedicalClinic',
    'Hospital',
    'ProfessionalService',
    'GeneralContractor',
    'Store',
    'Dentist',
    'Physician',
  ]);
  const hasFAQPage = has(['FAQPage', 'QAPage', 'HowTo']);
  const hasArticle = has(['Article', 'BlogPosting', 'NewsArticle']);
  const hasBreadcrumb = has(['BreadcrumbList']);
  const hasPerson = has(['Person', 'Physician', 'Attorney']);
  const hasWebSite = has(['WebSite', 'WebPage']);
  const sameAsUrls = Array.from(sameAsSet);

  let score = 0;

  if (parseErrorCount > 0) {
    issues.push(`JSON-LD 구문 오류가 ${parseErrorCount}건 발견되어 검색엔진이 해석하지 못합니다`);
  }

  if (schemas.length > 0 && parseErrorCount === 0) {
    score += 4;
    passes.push(`유효한 JSON-LD 구조화 데이터 ${schemas.length}개 엔티티 확인`);
  } else if (schemas.length > 0) {
    score += 2;
    passes.push(`JSON-LD 엔티티 ${schemas.length}개 확인 (일부 구문 오류 포함)`);
  } else {
    issues.push('Schema.org JSON-LD 구조화 데이터가 없습니다');
  }

  if (hasOrganization) {
    score += 4;
    passes.push(hasLocalBusiness ? '조직·업종 특화(LocalBusiness/전문서비스) 스키마 확인' : 'Organization 스키마 확인');
  } else {
    issues.push('조직·사업자(Organization/LocalBusiness) 스키마가 없습니다');
  }

  if (hasPerson && sameAsUrls.length > 0) {
    score += 4;
    passes.push(`인물(Person) 스키마 및 외부 공식 프로필(sameAs) ${sameAsUrls.length}개 연결됨`);
  } else if (hasPerson || sameAsUrls.length > 0) {
    score += 2;
    if (hasPerson) {
      passes.push('인물(Person) 스키마 확인');
      issues.push('외부 공식 채널을 연결하는 sameAs 속성이 없습니다 (엔티티 동일성 강화 필요)');
    } else {
      passes.push(`외부 공식 프로필(sameAs) ${sameAsUrls.length}개 연결됨`);
      issues.push('대표자·전문가(Person) 스키마가 없어 E-E-A-T 인물 인식이 약합니다');
    }
  } else {
    issues.push('Person 스키마와 외부 프로필 연결(sameAs)이 모두 없습니다');
  }

  if (hasFAQPage) {
    score += 4;
    passes.push('질문·답변형(FAQPage/HowTo) 스키마 확인 — AEO 핵심 신호');
  } else {
    issues.push('FAQPage 스키마가 없습니다 (AI 답변 인용에 유리한 구조화 데이터)');
  }

  if (hasWebSite || hasBreadcrumb || hasArticle) {
    score += 2;
    const foundAux = [hasWebSite && 'WebSite', hasBreadcrumb && 'BreadcrumbList', hasArticle && 'Article']
      .filter(Boolean)
      .join(', ');
    passes.push(`보조 구조 스키마 확인 (${foundAux})`);
  } else {
    issues.push('WebSite 또는 BreadcrumbList 스키마 추가를 권장합니다');
  }

  if (richEntityFieldCount >= 4) {
    score += 2;
    passes.push('스키마 핵심 속성(상호·설명·연락처·주소 등)이 충실하게 기재됨');
  } else if (schemas.length > 0) {
    issues.push('스키마에 연락처(telephone)·주소(address)·서비스 설명 등 핵심 속성을 보강하세요');
  }

  return {
    schemas,
    totalCount: schemas.length,
    parseErrorCount,
    hasOrganization,
    hasLocalBusiness,
    hasFAQPage,
    hasArticle,
    hasBreadcrumb,
    hasPerson,
    hasWebSite,
    sameAsUrls,
    score: Math.min(score, 20),
    maxScore: 20,
    issues,
    passes,
  };
}

function analyzeAiReadiness(
  robotsFetch: AuxTextFetch,
  llmsFetch: AuxTextFetch,
  crawlers: CrawlerCheck[],
  cleanTextLength: number
): AiReadinessAnalysis {
  const issues: string[] = [];
  const passes: string[] = [];
  let score = 0;

  const allowedBotCount = crawlers.filter((c) => c.status !== 'blocked').length;
  const blockedBots = crawlers.filter((c) => c.status === 'blocked');
  const blockedBotCount = blockedBots.length;

  if (robotsFetch.found) {
    score += 2;
    passes.push('robots.txt 파일 확인됨');
  } else {
    issues.push('robots.txt 파일이 없습니다 (크롤러 안내 및 사이트맵 선언 권장)');
  }

  if (blockedBotCount === 0) {
    score += 8;
    passes.push(`주요 검색·AI 크롤러 ${crawlers.length}종 모두 차단 없이 접근 가능`);
  } else {
    const ratio = allowedBotCount / crawlers.length;
    score += Math.round(ratio * 8);
    issues.push(
      `robots.txt에서 주요 AI·검색 봇 ${blockedBotCount}종이 차단되어 있습니다: ${blockedBots
        .map((b) => b.bot)
        .join(', ')}`
    );
  }

  const llmsTxtLinkCount = llmsFetch.found
    ? (llmsFetch.text.match(/https?:\/\/[^\s)>]+/g) || []).length
    : 0;
  const llmsTxtBytes = llmsFetch.found ? Buffer.byteLength(llmsFetch.text, 'utf8') : 0;

  if (llmsFetch.found && llmsTxtBytes >= 80) {
    score += 3;
    passes.push(`llms.txt 제공 중 (${llmsTxtBytes.toLocaleString()}바이트, 링크 ${llmsTxtLinkCount}개)`);
  } else if (llmsFetch.found) {
    score += 1;
    issues.push('llms.txt는 존재하지만 내용이 매우 짧습니다 (핵심 서비스·공식 링크 요약 권장)');
  } else {
    issues.push('llms.txt 파일이 없습니다 (필수는 아니나 AI 에이전트용 핵심 안내 파일로 권장)');
  }

  const ssrReadable = cleanTextLength >= 200;
  if (ssrReadable) {
    score += 2;
    passes.push(`초기 HTML에서 본문 텍스트 즉시 판독 가능 (${cleanTextLength.toLocaleString()}자)`);
  } else {
    issues.push(
      `초기 HTML 본문이 ${cleanTextLength}자로 매우 적습니다 — 자바스크립트 전용(CSR/SPA) 구조라면 일부 AI 크롤러가 내용을 읽지 못할 수 있습니다`
    );
  }

  return {
    robotsFound: robotsFetch.found,
    robotsUrl: robotsFetch.url,
    crawlers,
    allowedBotCount,
    blockedBotCount,
    llmsTxtFound: llmsFetch.found,
    llmsTxtUrl: llmsFetch.url,
    llmsTxtBytes,
    llmsTxtLinkCount,
    ssrReadable,
    visibleTextLength: cleanTextLength,
    score: Math.min(score, 15),
    maxScore: 15,
    issues,
    passes,
  };
}

function analyzeSemantic(html: string): SemanticAnalysis {
  const $ = cheerio.load(html);
  const issues: string[] = [];
  const passes: string[] = [];

  const h1s = $('h1');
  const h1Text = h1s
    .map((_, el) => $(el).text().replace(/\s+/g, ' ').trim())
    .get()
    .filter(Boolean);
  const h2Els = $('h2');
  const h2Count = h2Els.length;
  const h2Samples = h2Els
    .map((_, el) => $(el).text().replace(/\s+/g, ' ').trim())
    .get()
    .filter(Boolean)
    .slice(0, 8);
  const h3Count = $('h3').length;
  const hasHeader = $('header').length > 0;
  const hasNav = $('nav').length > 0;
  const hasMain = $('main').length > 0;
  const hasFooter = $('footer').length > 0;
  const hasArticleTag = $('article').length > 0;

  const imgs = $('img');
  const imgCount = imgs.length;
  const imgWithAlt = imgs.filter((_, el) => {
    const alt = $(el).attr('alt');
    const ariaHidden = $(el).attr('aria-hidden') === 'true';
    const rolePresentation = $(el).attr('role') === 'presentation';
    return Boolean(alt?.trim()) || ariaHidden || rolePresentation;
  }).length;

  let score = 0;

  if (h1s.length === 1) {
    score += 3;
    passes.push(`H1 대표 제목 1개 (적절): "${(h1Text[0] || '').slice(0, 36)}${(h1Text[0] || '').length > 36 ? '…' : ''}"`);
  } else if (h1s.length === 0) {
    issues.push('H1 대표 제목 태그가 없습니다');
  } else {
    score += 1;
    issues.push(`H1 태그가 ${h1s.length}개입니다 (페이지당 핵심 주제 1개 권장)`);
  }

  if (h2Count >= 2) {
    score += 2;
    passes.push(`H2 섹션 소제목 ${h2Count}개로 문서 구조 구분`);
  } else if (h2Count === 1) {
    score += 1;
    issues.push('H2 소제목이 1개뿐입니다 (주제별 2개 이상 구조화 권장)');
  } else {
    issues.push('H2 소제목이 없습니다');
  }

  if (h3Count > 0) {
    score += 1;
    passes.push(`H3 세부 항목 ${h3Count}개 사용`);
  }

  const landmarkCount = [hasHeader, hasNav, hasMain, hasFooter, hasArticleTag].filter(Boolean).length;
  if (landmarkCount >= 3) {
    score += 2;
    const used = [hasHeader && 'header', hasNav && 'nav', hasMain && 'main', hasFooter && 'footer', hasArticleTag && 'article']
      .filter(Boolean)
      .join(', ');
    passes.push(`시맨틱 랜드마크 태그 사용 (${used})`);
  } else if (landmarkCount >= 1) {
    score += 1;
    issues.push('시맨틱 영역 태그(header, nav, main, footer)를 충분히 활용하지 않고 있습니다');
  } else {
    issues.push('시맨틱 HTML 영역 태그(nav, main, footer)가 없습니다');
  }

  if (imgCount === 0) {
    score += 2;
    passes.push('대체 텍스트(alt) 누락 이미지 없음');
  } else if (imgWithAlt === imgCount) {
    score += 2;
    passes.push(`모든 이미지(${imgCount}개)에 대체 텍스트(alt) 적용됨`);
  } else if (imgWithAlt > 0) {
    score += 1;
    issues.push(`이미지 ${imgCount}개 중 ${imgCount - imgWithAlt}개에 대체 텍스트(alt)가 누락되었습니다`);
  } else {
    issues.push(`이미지 ${imgCount}개 전체에 대체 텍스트(alt)가 없습니다`);
  }

  return {
    h1Count: h1s.length,
    h1Text,
    h2Count,
    h3Count,
    h2Samples,
    hasHeader,
    hasNav,
    hasMain,
    hasFooter,
    hasArticleTag,
    imgCount,
    imgWithAlt,
    score: Math.min(score, 10),
    maxScore: 10,
    issues,
    passes,
  };
}

function analyzeSecurityAndEeat(page: FetchedPage, cleanBodyText: string, sameAsUrls: string[]): SecurityAnalysis {
  const $ = cheerio.load(page.html);
  const isHttps = page.finalUrl.startsWith('https://');

  const hsts = Boolean(page.headers.get('strict-transport-security'));
  const cspRaw = page.headers.get('content-security-policy') || '';
  const csp = Boolean(cspRaw);
  const xContentTypeOptions = (page.headers.get('x-content-type-options') || '').toLowerCase().includes('nosniff');
  const xFrameProtection =
    Boolean(page.headers.get('x-frame-options')) || cspRaw.toLowerCase().includes('frame-ancestors');
  const referrerPolicy = Boolean(page.headers.get('referrer-policy'));

  const headersCheck: SecurityHeadersCheck = {
    hsts,
    csp,
    xContentTypeOptions,
    xFrameProtection,
    referrerPolicy,
  };

  // E-E-A-T 신뢰 신호 실측
  const phoneMatches = Array.from(
    new Set(
      (cleanBodyText.match(/(?:0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}|1[568]\d{2}[-.\s]?\d{4})/g) || []).map((s) =>
        s.trim()
      )
    )
  ).slice(0, 3);
  const telLinks = $('a[href^="tel:"]').length;
  const hasPhone = phoneMatches.length > 0 || telLinks > 0;

  const emailMatches = Array.from(
    new Set(
      (cleanBodyText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).filter(
        (e) => !e.endsWith('.png') && !e.endsWith('.jpg')
      )
    )
  ).slice(0, 3);
  const mailLinks = $('a[href^="mailto:"]').length;
  const hasEmail = emailMatches.length > 0 || mailLinks > 0;

  const hasAddress =
    /(?:특별시|광역시|특별자치시|특별자치도|시\s+[가-힣]+구|로\s*\d+|길\s*\d+|사업자등록번호|대표자)/.test(
      cleanBodyText
    );
  const hasPrivacyOrTerms =
    $('a').toArray().some((el) => {
      const txt = $(el).text();
      const href = ($(el).attr('href') || '').toLowerCase();
      return /개인정보|이용약관|privacy|terms/i.test(txt) || /privacy|terms/.test(href);
    });

  const socialHosts = ['blog.naver.com', 'instagram.com', 'youtube.com', 'facebook.com', 'threads.net', 'threads.com', 'linkedin.com', 'pf.kakao.com', 'x.com', 'twitter.com'];
  const socialLinksSet = new Set<string>(sameAsUrls);
  $('a[href^="http"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    if (socialHosts.some((h) => href.includes(h))) {
      socialLinksSet.add(href);
    }
  });
  const socialLinkCount = socialLinksSet.size;

  const hasAuthorOrDate =
    $('meta[name="author"]').length > 0 ||
    $('time[datetime]').length > 0 ||
    /datePublished|dateModified|author/.test(page.html);

  const eeat: EeatSignals = {
    hasPhone,
    detectedPhones: phoneMatches,
    hasEmail,
    detectedEmails: emailMatches,
    hasAddress,
    hasPrivacyOrTerms,
    socialLinkCount,
    hasAuthorOrDate,
  };

  const issues: string[] = [];
  const passes: string[] = [];
  let score = 0;

  if (isHttps) {
    score += 3;
    passes.push(`HTTPS 암호화 연결 확인 (응답 ${page.responseTimeMs}ms)`);
  } else {
    issues.push('HTTPS(SSL)가 적용되지 않았습니다');
  }

  const headerCount = [hsts, csp, xContentTypeOptions, xFrameProtection, referrerPolicy].filter(Boolean).length;
  if (headerCount >= 4) {
    score += 3;
    passes.push(`주요 보안 응답 헤더 ${headerCount}/5종 적용됨`);
  } else if (headerCount >= 2) {
    score += 2;
    const missingHeaders = [
      !hsts && 'HSTS',
      !csp && 'CSP',
      !xContentTypeOptions && 'nosniff',
      !xFrameProtection && '클릭재킹 방어',
      !referrerPolicy && 'Referrer-Policy',
    ].filter(Boolean);
    issues.push(`일부 보안 헤더 보완 권장 (${missingHeaders.join(', ')})`);
  } else {
    score += headerCount > 0 ? 1 : 0;
    issues.push('보안 응답 헤더(HSTS·CSP·nosniff·Referrer-Policy)가 대부분 미설정입니다');
  }

  const eeatCount = [hasPhone || hasEmail, hasAddress, hasPrivacyOrTerms, socialLinkCount > 0 || hasAuthorOrDate].filter(
    Boolean
  ).length;
  score += eeatCount;

  if (hasPhone || hasEmail) {
    passes.push('공개 연락처(전화 또는 이메일) 확인 — 실재 사업자 신뢰 신호');
  } else {
    issues.push('홈 화면에서 공개 연락처(전화번호·이메일)를 찾기 어렵습니다');
  }

  if (hasAddress) {
    passes.push('주소·대표자 또는 사업자 식별 정보 확인');
  } else {
    issues.push('소재지·대표자·사업자 정보 표기를 보강하면 지역·신뢰 인식이 높아집니다');
  }

  if (hasPrivacyOrTerms) {
    passes.push('개인정보처리방침 또는 이용약관 링크 확인');
  } else {
    issues.push('개인정보처리방침·이용약관 링크가 보이지 않습니다');
  }

  if (socialLinkCount > 0 || hasAuthorOrDate) {
    passes.push(`외부 채널·저자 신뢰 신호 확인 (외부 공식 링크 ${socialLinkCount}건)`);
  } else {
    issues.push('공식 SNS·블로그 연결이나 작성자·갱신일 표기가 부족합니다');
  }

  if (page.responseTimeMs > 2500) {
    issues.push(`서버 첫 응답(TTFB)이 ${page.responseTimeMs}ms로 느립니다 (1,000ms 이내 권장)`);
  }

  return {
    isHttps,
    httpStatus: page.status,
    finalUrl: page.finalUrl,
    redirected: page.finalUrl !== page.finalUrl,
    responseTimeMs: page.responseTimeMs,
    headers: headersCheck,
    eeat,
    score: Math.min(score, 10),
    maxScore: 10,
    issues,
    passes,
  };
}

function analyzeContent(html: string, cleanBodyText: string, hostname: string): ContentAnalysis {
  const $ = cheerio.load(html);
  const wordCount = cleanBodyText.length;
  const hasTables = $('table').length > 0;
  const hasLists = $('ul, ol').length > 0;
  const hasDetailsFaq = $('details summary').length >= 2;
  const hasFaqText =
    /자주\s*묻는\s*질문|자주\s*하는\s*질문|\bfaq\b|q\s*&\s*a/i.test(cleanBodyText) || hasDetailsFaq;

  const headingTexts = $('h2, h3')
    .map((_, el) => $(el).text().replace(/\s+/g, ' ').trim())
    .get()
    .filter(Boolean);
  const questionPattern = /\?|방법|절차|비용|기준|차이|언제|어떻게|무엇|왜|가능한가요|얼마|faq|질문/i;
  const questionHeadingCount = headingTexts.filter((t) => questionPattern.test(t)).length;

  let internalLinks = 0;
  let externalLinks = 0;
  $('a[href]').each((_, el) => {
    const href = ($(el).attr('href') || '').trim();
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }
    if (href.startsWith('/') || href.startsWith('./') || href.includes(hostname)) {
      internalLinks += 1;
    } else if (href.startsWith('http')) {
      externalLinks += 1;
    }
  });

  const hasStructured = hasTables || hasLists;
  const issues: string[] = [];
  const passes: string[] = [];
  let score = 0;

  if (wordCount >= 800) {
    score += 3;
    passes.push(`순수 본문 분량 충분 (${wordCount.toLocaleString()}자, 스크립트 제외 실측)`);
  } else if (wordCount >= 300) {
    score += 1;
    issues.push(`순수 본문 텍스트가 ${wordCount.toLocaleString()}자로 다소 짧습니다 (800자 이상 권장)`);
  } else {
    issues.push(`순수 본문 텍스트가 ${wordCount.toLocaleString()}자로 매우 적습니다`);
  }

  if (questionHeadingCount >= 2) {
    score += 3;
    passes.push(`질문·해결형 소제목 ${questionHeadingCount}개 확인 (AI 답변 추출에 유리)`);
  } else if (questionHeadingCount === 1) {
    score += 1;
    issues.push('질문·해결형 소제목(H2/H3)이 1개뿐입니다 (고객이 실제 묻는 질문 형태로 2개 이상 구성 권장)');
  } else {
    issues.push('질문형 소제목(예: 비용·절차·기준·방법)이 없어 AEO 답변 매칭력이 떨어집니다');
  }

  if (hasFaqText) {
    score += 3;
    passes.push(hasDetailsFaq ? 'FAQ 아코디언(<details>) 섹션 확인' : 'FAQ·질문답변 섹션 감지됨');
  } else {
    issues.push('FAQ(자주 묻는 질문) 섹션이 없습니다 (AEO 핵심 구성요소)');
  }

  if (hasTables) {
    score += 2;
    passes.push('비교·정리 표(<table>) 사용됨 — AI 인용률에 유리한 구조');
  } else {
    issues.push('비교표·기준표(<table>)를 추가하면 AI가 핵심 정보를 정확히 인용하기 쉽습니다');
  }

  if (hasLists) {
    score += 2;
    passes.push('항목 목록(<ul>/<ol>)으로 정보 구조화됨');
  } else {
    issues.push('글머리표·번호 목록(<ul>/<ol>)이 없습니다');
  }

  if (internalLinks >= 3 && externalLinks >= 1) {
    score += 2;
    passes.push(`링크 구조 양호 (내부 ${internalLinks}개 · 외부 ${externalLinks}개)`);
  } else if (internalLinks >= 2 || externalLinks >= 1) {
    score += 1;
    issues.push(`내부(${internalLinks}개)·외부(${externalLinks}개) 연결 링크를 균형 있게 보강하세요`);
  } else {
    issues.push('페이지 내 탐색 링크가 거의 없어 사이트 구조 파악이 어렵습니다');
  }

  return {
    wordCount,
    questionHeadingCount,
    hasStructuredContent: hasStructured,
    hasFAQSection: hasFaqText,
    hasTables,
    hasLists,
    internalLinks,
    externalLinks,
    score: Math.min(score, 15),
    maxScore: 15,
    issues,
    passes,
  };
}

function normalizeUrlForCompare(raw: string): string {
  try {
    const u = new URL(raw);
    const path = u.pathname.replace(/\/+$/, '') || '/';
    return `${u.protocol}//${u.hostname.toLowerCase()}${path}`;
  } catch {
    return raw.trim().replace(/\/+$/, '').toLowerCase();
  }
}

function analyzeIndexing(
  metaRobots: string | null,
  xRobotsTag: string | null,
  canonical: string | null,
  finalUrl: string,
  sitemapFetch: AuxTextFetch
): IndexingAnalysis {
  const issues: string[] = [];
  const passes: string[] = [];
  let score = 0;

  const combinedRobots = `${metaRobots || ''} ${xRobotsTag || ''}`.toLowerCase();
  const isNoindex = combinedRobots.includes('noindex');

  if (!isNoindex) {
    score += 4;
    passes.push('색인 차단(noindex) 설정 없음 — 검색엔진 색인 허용 상태');
  } else {
    issues.push('치명: 페이지에 noindex가 설정되어 검색엔진과 AI 검색 결과에서 제외됩니다');
  }

  const isValidXmlSitemap =
    sitemapFetch.found && (/<urlset\b/i.test(sitemapFetch.text) || /<sitemapindex\b/i.test(sitemapFetch.text));
  const urlMatches = isValidXmlSitemap ? sitemapFetch.text.match(/<loc>\s*https?:\/\/[^<]+<\/loc>/gi) || [] : [];
  const sitemapUrlCount = urlMatches.length;
  const sitemapHasLastmod = isValidXmlSitemap && /<lastmod>[^<]+<\/lastmod>/i.test(sitemapFetch.text);

  if (isValidXmlSitemap) {
    score += 5;
    passes.push(`유효한 sitemap.xml 확인 (${sitemapFetch.url})`);
    if (sitemapUrlCount > 0 && sitemapHasLastmod) {
      score += 3;
      passes.push(`사이트맵 내 URL ${sitemapUrlCount.toLocaleString()}건 및 수정일(lastmod) 포함`);
    } else if (sitemapUrlCount > 0) {
      score += 2;
      passes.push(`사이트맵 내 URL ${sitemapUrlCount.toLocaleString()}건 확인`);
      issues.push('sitemap.xml에 최종 수정일(<lastmod>) 표기를 추가하면 재수집 효율이 높아집니다');
    } else {
      score += 1;
      issues.push('sitemap.xml 안에 <loc> URL 항목이 비어 있습니다');
    }
  } else {
    issues.push('유효한 sitemap.xml을 찾지 못했습니다 (검색엔진 페이지 발견성 저하)');
  }

  let canonicalMatchesFinal: boolean | null = null;
  if (canonical) {
    try {
      const resolvedCanonical = new URL(canonical, finalUrl).toString();
      canonicalMatchesFinal = normalizeUrlForCompare(resolvedCanonical) === normalizeUrlForCompare(finalUrl);
      if (canonicalMatchesFinal) {
        score += 3;
        passes.push('대표 URL(canonical)이 최종 접속 주소와 정확히 일치합니다');
      } else {
        score += 1;
        issues.push(`대표 URL(canonical: ${resolvedCanonical})이 현재 주소(${finalUrl})와 다릅니다 (의도한 별칭 도메인인지 확인 필요)`);
      }
    } catch {
      issues.push('canonical URL 형식이 올바르지 않습니다');
    }
  } else {
    issues.push('canonical URL이 없어 대표 주소 지정이 불명확합니다');
  }

  return {
    estimatedPages: -1, // 실제 Google/Naver 색인 수는 무료 크롤링에서 추정하지 않음
    isNoindex,
    xRobotsTag,
    sitemapFound: isValidXmlSitemap,
    sitemapUrl: isValidXmlSitemap ? sitemapFetch.url : null,
    sitemapUrlCount,
    sitemapHasLastmod,
    canonicalMatchesFinal,
    score: Math.min(score, 15),
    maxScore: 15,
    issues,
    passes,
  };
}

function buildPrioritizedActions(params: {
  meta: MetaAnalysis;
  schema: SchemaAnalysis;
  aiReadiness: AiReadinessAnalysis;
  semantic: SemanticAnalysis;
  security: SecurityAnalysis;
  content: ContentAnalysis;
  indexing: IndexingAnalysis;
}): PrioritizedAction[] {
  const actions: PrioritizedAction[] = [];
  const { meta, schema, aiReadiness, semantic, security, content, indexing } = params;

  // P0: 즉각 해결해야 하는 치명 차단·기반 문제
  if (indexing.isNoindex) {
    actions.push({
      priority: 'P0',
      category: '색인 인프라',
      title: 'noindex 색인 차단 해제',
      impact: '현재 검색엔진과 AI 검색이 이 페이지를 색인하지 못하도록 막혀 있습니다.',
      howTo: '<meta name="robots" content="noindex"> 또는 서버 X-Robots-Tag 헤더를 제거하고 index, follow로 변경하세요.',
      difficulty: '쉬움',
    });
  }
  if (!security.isHttps) {
    actions.push({
      priority: 'P0',
      category: '보안·신뢰',
      title: 'HTTPS(SSL 인증서) 적용 및 자동 리디렉션',
      impact: '보안 미적용 사이트는 검색 순위와 사용자·AI 신뢰도가 크게 떨어집니다.',
      howTo: '호스팅·Cloudflare에서 무료 SSL을 활성화하고 HTTP 접속을 HTTPS로 301 영구 이동시키세요.',
      difficulty: '보통',
    });
  }
  if (aiReadiness.blockedBotCount > 0) {
    const blockedNames = aiReadiness.crawlers
      .filter((c) => c.status === 'blocked')
      .map((c) => c.bot)
      .join(', ');
    actions.push({
      priority: 'P0',
      category: 'AI 크롤러',
      title: `차단된 AI·검색 크롤러 허용 (${blockedNames})`,
      impact: 'AI 봇이 사이트를 읽지 못하면 ChatGPT·Perplexity·Claude 답변 출처에 오르기 어렵습니다.',
      howTo: '하단 맞춤 코드의 robots.txt 규칙을 참고해 허용할 검색·AI 봇의 Disallow 규칙을 해제하세요.',
      difficulty: '쉬움',
    });
  }
  if (!aiReadiness.ssrReadable) {
    actions.push({
      priority: 'P0',
      category: 'AI 크롤러',
      title: '초기 HTML 본문 노출(SSR/정적 렌더링) 전환',
      impact: '자바스크립트 실행 전 본문이 비어 있으면 여러 AI 크롤러가 빈 페이지로 인식합니다.',
      howTo: '핵심 소개·서비스·FAQ 텍스트가 서버에서 완성된 HTML로 내려오도록 SSR 또는 정적 생성을 적용하세요.',
      difficulty: '개발 필요',
    });
  }
  if (schema.parseErrorCount > 0) {
    actions.push({
      priority: 'P0',
      category: '구조화 데이터',
      title: 'JSON-LD 문법 오류 수정',
      impact: '구문 오류가 있는 스키마 블록 전체가 검색엔진에서 무시됩니다.',
      howTo: 'script[type="application/ld+json"] 내부의 쉼표·따옴표 오류를 수정하고 Google 리치 결과 테스트로 검증하세요.',
      difficulty: '쉬움',
    });
  }

  // P1: AI 인용률과 검색 발견성을 가장 크게 끌어올리는 핵심 과제
  if (!schema.hasOrganization) {
    actions.push({
      priority: 'P1',
      category: '구조화 데이터',
      title: '사업체(Organization/LocalBusiness) JSON-LD 추가',
      impact: 'AI가 상호명·업종·지역·연락처를 하나의 명확한 엔티티로 인식하는 출발점입니다.',
      howTo: '하단 "맞춤 개선 코드" 탭에서 생성된 JSON-LD를 복사해 홈페이지 <head>에 삽입하세요.',
      difficulty: '쉬움',
    });
  }
  if (!schema.hasFAQPage || !content.hasFAQSection) {
    actions.push({
      priority: 'P1',
      category: '콘텐츠·AEO',
      title: '질문형 FAQ 섹션 + FAQPage 스키마 함께 구축',
      impact: '고객이 AI에 실제로 묻는 질문(비용·절차·기준)에 직접 답하는 구조가 AEO 인용의 핵심입니다.',
      howTo: '본문에 자주 묻는 질문 4~6개를 두괄식 답변으로 작성하고, 동일한 내용의 FAQPage JSON-LD를 추가하세요.',
      difficulty: '보통',
    });
  }
  if (!indexing.sitemapFound) {
    actions.push({
      priority: 'P1',
      category: '색인 인프라',
      title: 'sitemap.xml 생성 및 검색도구 제출',
      impact: '사이트맵이 없으면 새 글·서비스 페이지가 Google·Naver·Bing에 제때 발견되지 않습니다.',
      howTo: '/sitemap.xml을 생성해 robots.txt에 Sitemap 경로를 명시하고 Search Console·서치어드바이저에 제출하세요.',
      difficulty: '보통',
    });
  }
  if (!meta.title || !meta.description || !meta.canonical) {
    actions.push({
      priority: 'P1',
      category: '메타·검색 기본',
      title: '핵심 메타태그(title · description · canonical) 정비',
      impact: '검색 결과 클릭률과 중복 페이지 방지, AI 요약의 첫 문장 정확도에 직접 영향을 줍니다.',
      howTo: '지역·핵심 업종을 담은 60자 이내 title, 160자 이내 description, 정확한 canonical 주소를 설정하세요.',
      difficulty: '쉬움',
    });
  }
  if (!schema.hasPerson || schema.sameAsUrls.length === 0) {
    actions.push({
      priority: 'P1',
      category: '엔티티·신뢰',
      title: '전문가(Person) 스키마와 공식 채널(sameAs) 연결',
      impact: '동명이인·유사 상호와 구분되고, 블로그·SNS·공식 홈페이지가 하나의 전문가로 통합 인식됩니다.',
      howTo: '대표자/전문가 Person 스키마에 자격·경력과 네이버 블로그·유튜브·SNS 공식 URL을 sameAs 배열로 연결하세요.',
      difficulty: '보통',
    });
  }

  // P2: 완성도를 높이는 권장 보강 과제
  if (content.questionHeadingCount < 2 || !content.hasTables) {
    actions.push({
      priority: 'P2',
      category: '콘텐츠·AEO',
      title: '질문형 소제목(H2)과 비교·기준표 추가',
      impact: '긴 서술형 문장보다 표와 질문형 소제목이 AI 요약 답변에 훨씬 정확하게 인용됩니다.',
      howTo: '핵심 서비스 페이지에 "비용·절차·대상 비교표"와 질문형 H2 소제목 2개 이상을 배치하세요.',
      difficulty: '보통',
    });
  }
  if (!aiReadiness.llmsTxtFound) {
    actions.push({
      priority: 'P2',
      category: 'AI 크롤러',
      title: 'llms.txt 안내 파일 추가',
      impact: 'AI 에이전트가 사이트의 핵심 페이지와 공식 소개를 빠르게 파악하는 보조 지도 역할을 합니다.',
      howTo: '하단 맞춤 코드의 llms.txt 초안을 보완해 사이트 루트(/llms.txt)에 배치하세요.',
      difficulty: '쉬움',
    });
  }
  if (semantic.h1Count !== 1 || (semantic.imgCount > 0 && semantic.imgWithAlt < semantic.imgCount)) {
    actions.push({
      priority: 'P2',
      category: '시맨틱 HTML',
      title: 'H1 단일화 및 이미지 대체 텍스트(alt) 보완',
      impact: '문서 주제 계층이 명확해지고 시각·검색 접근성이 함께 개선됩니다.',
      howTo: '페이지당 H1은 1개만 두고, 모든 의미 있는 이미지에 구체적인 한글 alt 설명을 입력하세요.',
      difficulty: '쉬움',
    });
  }
  if (!security.headers.csp || !security.headers.xContentTypeOptions || !security.headers.hsts) {
    actions.push({
      priority: 'P2',
      category: '보안·신뢰',
      title: 'HTTP 보안 응답 헤더 보강 (HSTS·CSP·nosniff)',
      impact: '브라우저·검색엔진의 기술 신뢰도와 기본 보안 방어 수준을 끌어올립니다.',
      howTo: '웹서버(Nginx/Vercel/Cloudflare) 설정에 HSTS, X-Content-Type-Options: nosniff, CSP를 추가하세요.',
      difficulty: '개발 필요',
    });
  }

  return actions;
}

function buildIndustryAlert(persona: SuggestedPersona | null, cleanBodyText: string): IndustryComplianceAlert | null {
  if (!persona) return null;

  if (persona === 'hospital') {
    const flaggedTerms = MEDICAL_AD_RISK_TERMS.filter((term) => cleanBodyText.includes(term));
    return {
      industry: 'hospital',
      label: '병원·의원 업종 특화 점검 (의료광고법·의료 Schema)',
      flaggedTerms,
      guidance: [
        '의료법 제56조 기준에 맞춰 "최고·유일·100% 완치" 같은 과장·비교 표현 대신 진료과목·의료진 약력·진료시간·장비 등 객관 정보를 구조화하세요.',
        'MedicalBusiness · MedicalClinic · Physician 스키마에 진료과목(medicalSpecialty)과 진료시간(openingHours)을 명시하면 AI 지역 추천 정확도가 올라갑니다.',
        '환자 후기·치료 전후 비교 대신 "질환별 FAQ · 내원 전 준비사항 · 건강보험 적용 기준" 중심의 AEO 콘텐츠가 안전하고 효과적입니다.',
      ],
    };
  }

  if (persona === 'construction') {
    return {
      industry: 'construction',
      label: '건설·시공 업종 특화 점검 (실적·안전·GeneralContractor Schema)',
      flaggedTerms: [],
      guidance: [
        'GeneralContractor 또는 HomeAndConstructionBusiness 스키마에 보유 면허·주력 공종·시공 가능 지역(areaServed)을 구조화하세요.',
        '발주처·원청이 AI에 검색하는 "공종별 시공 절차 · 안전보건관리체계 · 중처법 대응 기준"을 표와 FAQ로 정리하면 B2B 신뢰도가 높아집니다.',
      ],
    };
  }

  return {
    industry: 'sme',
    label: '기업·전문서비스 업종 특화 점검 (엔티티·차별화 콘텐츠)',
    flaggedTerms: [],
    guidance: [
      'Organization · Service · FAQPage 스키마와 공식 블로그·SNS(sameAs)를 연결해 회사명·핵심 서비스·지역을 하나의 엔티티로 묶으세요.',
      '단순 홍보 문구보다 "실제 업무 절차 · 비용 기준 · 자주 묻는 질문 · 현장 사례"처럼 AI가 인용할 수 있는 구체적 정보 페이지를 구축하세요.',
    ],
  };
}

function calculateGrade(score: number): Grade {
  if (score >= 80) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  if (score >= 20) return 'D';
  return 'F';
}

export interface AnalyzeUrlOutput {
  result: DiagnosisResult;
  bodyExcerpt: string;
}

export async function analyzeUrlWithExcerpt(
  inputUrl: string,
  selectedPersona?: SuggestedPersona | null
): Promise<AnalyzeUrlOutput> {
  const validated = validateExternalUrl(inputUrl);
  if (!validated.ok) {
    throw new Error(validated.error);
  }

  const parsedUrl = validated.url;
  const url = parsedUrl.toString();
  const page = await fetchPageWithFallback(url);

  const finalParsed = new URL(page.finalUrl);
  const origin = finalParsed.origin;
  const domain = finalParsed.hostname;
  let displayDomain = domain;
  try {
    displayDomain = domainToUnicode(domain) || domain;
  } catch {
    displayDomain = domain;
  }

  // 보조 파일(robots.txt, llms.txt, 기본 sitemap.xml) 병렬 실측
  const [robotsFetch, llmsFetch, defaultSitemapFetch] = await Promise.all([
    fetchAuxText(`${origin}/robots.txt`),
    fetchAuxText(`${origin}/llms.txt`),
    fetchAuxText(`${origin}/sitemap.xml`),
  ]);

  const { crawlers, sitemapUrls } = parseRobotsForBots(robotsFetch.text, robotsFetch.found);

  // robots.txt에 별도 Sitemap 경로가 선언되어 있고 기본 /sitemap.xml이 없으면 해당 경로 1회 추가 확인
  let sitemapFetch = defaultSitemapFetch;
  if (!defaultSitemapFetch.found && sitemapUrls.length > 0) {
    const firstDeclared = sitemapUrls[0];
    const safeCheck = validateExternalUrl(firstDeclared);
    if (safeCheck.ok) {
      sitemapFetch = await fetchAuxText(safeCheck.url.toString());
    }
  }

  const cleanBodyText = extractCleanBodyText(page.html);
  const meta = analyzeMeta(page.html);
  const schema = analyzeSchema(page.html);
  const aiReadiness = analyzeAiReadiness(robotsFetch, llmsFetch, crawlers, cleanBodyText.length);
  const semantic = analyzeSemantic(page.html);
  const security = analyzeSecurityAndEeat(page, cleanBodyText, schema.sameAsUrls);
  security.redirected = normalizeUrlForCompare(url) !== normalizeUrlForCompare(page.finalUrl);
  const content = analyzeContent(page.html, cleanBodyText, domain);
  const indexing = analyzeIndexing(
    meta.metaRobots,
    page.headers.get('x-robots-tag'),
    meta.canonical,
    page.finalUrl,
    sitemapFetch
  );

  // 페르소나 자동 추론 (사용자 선택이 있으면 우선, 없으면 자동 감지)
  const detection = detectPersona({
    url: page.finalUrl,
    domain: displayDomain,
    title: meta.title,
    h1Texts: semantic.h1Text,
    bodySnippet: cleanBodyText.slice(0, 3000),
  });
  const effectivePersona = selectedPersona ?? detection?.persona ?? null;

  const scoreBreakdown: ScoreBreakdown = {
    meta: meta.score,
    schema: schema.score,
    aiReadiness: aiReadiness.score,
    semantic: semantic.score,
    security: security.score,
    content: content.score,
    indexing: indexing.score,
  };

  const totalScore = Object.values(scoreBreakdown).reduce((a, b) => a + b, 0);
  const grade = calculateGrade(totalScore);

  const prioritizedActions = buildPrioritizedActions({
    meta,
    schema,
    aiReadiness,
    semantic,
    security,
    content,
    indexing,
  });

  const allIssues = [
    ...indexing.issues,
    ...aiReadiness.issues,
    ...schema.issues,
    ...meta.issues,
    ...content.issues,
    ...semantic.issues,
    ...security.issues,
  ];

  const topRecommendations = prioritizedActions.slice(0, 7).map((a) => `[${a.priority}] ${a.title} — ${a.impact}`);
  const industryAlert = buildIndustryAlert(effectivePersona, cleanBodyText);

  const result: DiagnosisResult = {
    url,
    finalUrl: page.finalUrl,
    domain,
    displayDomain,
    analyzedAt: new Date().toISOString(),
    responseTimeMs: page.responseTimeMs,
    totalScore,
    grade,
    scoreBreakdown,
    meta,
    schema,
    aiReadiness,
    semantic,
    security,
    content,
    indexing,
    topIssues: allIssues.slice(0, 12),
    topRecommendations,
    prioritizedActions,
    suggestedPersona: detection?.persona ?? null,
    selectedPersona: selectedPersona ?? null,
    industryAlert,
  };

  return {
    result,
    bodyExcerpt: cleanBodyText.slice(0, 2600),
  };
}

export async function analyzeUrl(
  inputUrl: string,
  selectedPersona?: SuggestedPersona | null
): Promise<DiagnosisResult> {
  const { result } = await analyzeUrlWithExcerpt(inputUrl, selectedPersona);
  return result;
}
