import type { Metadata } from 'next';

const PAGE_URL = 'https://xn--hc0b21et01ao2a.com/diagnose';
const PAGE_TITLE = '무료 AEO·GEO 진단';
const PAGE_DESCRIPTION =
  'URL을 입력하면 메타태그, Schema.org, AI 크롤러 허용 여부(robots.txt·llms.txt), sitemap.xml, 시맨틱 구조, 보안·E-E-A-T 7대 영역을 실측 분석하고 맞춤 개선 코드를 바로 제공합니다.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `${PAGE_TITLE} | SilroGEO`,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: 'website',
  },
};

export default function DiagnoseLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
