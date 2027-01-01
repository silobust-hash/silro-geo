import type { DiagnosisResult, SuggestedPersona } from './types';

function getSchemaOrgType(persona?: SuggestedPersona | null): string {
  if (persona === 'hospital') return 'MedicalBusiness';
  if (persona === 'construction') return 'GeneralContractor';
  return 'Organization';
}

export function generateJsonLdSnippet(result: DiagnosisResult): string {
  const persona = result.selectedPersona ?? result.suggestedPersona ?? null;
  const orgType = getSchemaOrgType(persona);
  const origin = new URL(result.finalUrl).origin;
  const siteName = (result.meta.title || result.displayDomain).split('|')[0].split('-')[0].trim();
  const description =
    result.meta.description || `${siteName} 공식 홈페이지 — 핵심 서비스와 자주 묻는 질문을 안내합니다.`;

  const orgNode: Record<string, unknown> = {
    '@type': orgType,
    '@id': `${origin}/#organization`,
    name: siteName,
    url: origin,
    description,
    ...(result.security.eeat.detectedPhones[0]
      ? { telephone: result.security.eeat.detectedPhones[0] }
      : { telephone: '000-000-0000' }),
    ...(result.security.eeat.detectedEmails[0]
      ? { email: result.security.eeat.detectedEmails[0] }
      : {}),
    ...(result.schema.sameAsUrls.length > 0
      ? { sameAs: result.schema.sameAsUrls }
      : { sameAs: ['https://blog.naver.com/공식블로그', 'https://www.instagram.com/공식계정'] }),
  };

  const graph: Array<Record<string, unknown>> = [
    orgNode,
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: origin,
      name: siteName,
      inLanguage: 'ko-KR',
      publisher: { '@id': `${origin}/#organization` },
    },
  ];

  if (!result.schema.hasFAQPage) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `${siteName}의 주요 서비스와 상담 절차는 어떻게 되나요?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: '고객이 실제로 자주 묻는 핵심 질문에 2~3문장으로 명확하게 답하고, 기준·절차·준비사항을 구체적으로 기재하세요.',
          },
        },
        {
          '@type': 'Question',
          name: '비용 산정 기준이나 예약·문의 방법이 궁금합니다.',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '서비스 범위별 기준과 전화·카카오톡·홈페이지 문의 경로를 본문과 동일하게 맞춰 작성하세요.',
          },
        },
      ],
    });
  }

  const payload = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  return `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
}

export function generateRobotsTxtSnippet(result: DiagnosisResult): string {
  const origin = new URL(result.finalUrl).origin;
  return [
    '# 검색엔진 및 주요 AI 검색 크롤러 허용 예시',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Yeti',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
  ].join('\n');
}

export function generateLlmsTxtSnippet(result: DiagnosisResult): string {
  const origin = new URL(result.finalUrl).origin;
  const siteName = (result.meta.title || result.displayDomain).split('|')[0].split('-')[0].trim();
  const description =
    result.meta.description || '핵심 서비스, 전문 분야, 상담 안내를 제공하는 공식 사이트입니다.';

  return [
    `# ${siteName}`,
    '',
    `> ${description}`,
    '',
    '## 핵심 페이지',
    `- 공식 홈: ${origin}/`,
    `- 주요 서비스 안내: ${origin}/services`,
    `- 자주 묻는 질문(FAQ): ${origin}/faq`,
    `- 문의 및 상담: ${origin}/contact`,
    '',
    '## 기본 정보',
    `- 공식 도메인: ${origin}`,
    `- 연락처: ${result.security.eeat.detectedPhones[0] || '대표 전화번호 입력'}`,
    `- 이메일: ${result.security.eeat.detectedEmails[0] || '대표 이메일 입력'}`,
  ].join('\n');
}

export function generateMarkdownSummary(result: DiagnosisResult): string {
  const analyzedDate = new Date(result.analyzedAt).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
  });

  const rows = [
    ['메타·검색 기본', `${result.meta.score}/${result.meta.maxScore}`, `${result.meta.issues.length}건`],
    ['구조화 데이터(Schema)', `${result.schema.score}/${result.schema.maxScore}`, `${result.schema.issues.length}건`],
    ['AI 크롤러·접근성', `${result.aiReadiness.score}/${result.aiReadiness.maxScore}`, `${result.aiReadiness.issues.length}건`],
    ['콘텐츠·답변 구조', `${result.content.score}/${result.content.maxScore}`, `${result.content.issues.length}건`],
    ['시맨틱 HTML', `${result.semantic.score}/${result.semantic.maxScore}`, `${result.semantic.issues.length}건`],
    ['색인 인프라', `${result.indexing.score}/${result.indexing.maxScore}`, `${result.indexing.issues.length}건`],
    ['보안·E-E-A-T 신뢰', `${result.security.score}/${result.security.maxScore}`, `${result.security.issues.length}건`],
  ];

  const lines = [
    `# SilroGEO AEO·GEO 무료 진단 요약`,
    '',
    `- 대상 사이트: ${result.displayDomain} (${result.finalUrl})`,
    `- 진단 시각: ${analyzedDate} (응답 ${result.responseTimeMs}ms)`,
    `- 종합 점수: **${result.totalScore}점 / 100점 (등급 ${result.grade})**`,
    '',
    '## 영역별 점수',
    '| 영역 | 점수 | 보완 필요 |',
    '|---|---:|---:|',
    ...rows.map(([name, score, issues]) => `| ${name} | ${score} | ${issues} |`),
    '',
    '## 우선 개선 과제',
    ...result.prioritizedActions.slice(0, 6).map((a, idx) => `${idx + 1}. [${a.priority}] ${a.title} — ${a.impact}`),
    ...(result.aiInsight?.status === 'ready' && result.aiInsight.data
      ? [
          '',
          `## Gemini 4 Neon (${result.aiInsight.model}) AI 총평`,
          result.aiInsight.data.executiveSummary,
        ]
      : []),
    '',
    '> 본 결과는 공개 HTML·robots.txt·sitemap.xml·llms.txt·응답 헤더 실측 기반입니다. 실제 ChatGPT·Gemini·Perplexity 답변 인용률과 Google/Naver 색인 수는 정밀 컨설팅에서 별도 실측합니다.',
    '> 진단 출처: SilroGEO (https://geo.silronomu.com/diagnose)',
  ];

  return lines.join('\n');
}
