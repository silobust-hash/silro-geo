const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://geo.silronomu.com").replace(/\/+$/, "");

const ITEMS = [
  {
    path: "/",
    title: "SilroGEO | 박실로 노무사의 AI 검색노출·업무화",
    description:
      "박실로 공인노무사가 운영하는 AEO·GEO·AI경영진단 전문 사이트. 전국 기업을 대상으로 AI 검색 노출과 업무 자동화를 진단·설계·구축합니다.",
  },
  {
    path: "/aeo-geo",
    title: "AEO·GEO 최적화 서비스 | SilroGEO",
    description:
      "ChatGPT·Perplexity·Gemini·Google AI Overview에서 기업이 먼저 추천·인용되도록 구조화 데이터, llms.txt, SSR 및 콘텐츠 구조를 설계합니다.",
  },
  {
    path: "/ai-consulting",
    title: "AI경영진단 컨설팅 | SilroGEO",
    description:
      "조직도·업무분장 분석부터 AI 활용 4단계 판정, 업무 표준화, 자동화 구축 및 임직원 교육까지 6단계로 진행하는 기업 맞춤 AI 경영진단입니다.",
  },
  {
    path: "/diagnose",
    title: "무료 AEO·GEO 진단 도구 | SilroGEO",
    description:
      "도메인 주소 입력만으로 메타태그, JSON-LD, robots.txt, 사이트맵, AI 검색 노출 적합도를 실측 진단합니다.",
  },
  {
    path: "/for/hospital",
    title: "병원·의료기관 AEO·GEO 및 AI 업무화 | SilroGEO",
    description:
      "병원장·의료기관 경영진을 위한 지역 AI 검색 노출 최적화와 노무·문서·인사 업무 AI 자동화 안내입니다.",
  },
  {
    path: "/for/construction",
    title: "건설사·현장 AEO·GEO 및 안전·노무 AI 업무화 | SilroGEO",
    description:
      "건설사 대표·안전관리자를 위한 위험성평가·노무 문서 AI 표준화와 기업 신뢰 검색 노출 설계입니다.",
  },
  {
    path: "/for/sme",
    title: "중소기업·기관 AEO·GEO 및 AI 경영진단 | SilroGEO",
    description:
      "중소기업 경영진을 위한 반복 문서·인사노무·고객응대 AI 자동화와 생성형 검색 인용 구조 구축 안내입니다.",
  },
];

const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

export function GET() {
  const pubDate = new Date("2027-01-01T00:00:00+09:00").toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc("SilroGEO | 박실로 노무사의 AI 검색노출·업무화")}</title>
<link>${SITE_URL}/</link>
<description>${esc("박실로 공인노무사·한동노무법인의 AEO·GEO·AI경영진단 공식 RSS 피드")}</description>
<language>ko-KR</language>
<lastBuildDate>${pubDate}</lastBuildDate>
<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${ITEMS.map(
  (item) => `<item>
<title>${esc(item.title)}</title>
<link>${SITE_URL}${item.path}</link>
<guid isPermaLink="true">${SITE_URL}${item.path}</guid>
<description>${esc(item.description)}</description>
<pubDate>${pubDate}</pubDate>
</item>`,
).join("\n")}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
