import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_KR } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { KakaoConsultButton } from '@/components/kakao-consult-button';
import { SiteFooter } from '@/components/site-footer';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerifKr = Noto_Serif_KR({
  variable: "--font-serif-kr",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://geo.silronomu.com"
).replace(/\/+$/, "");
const SITE_TITLE = "SilroGEO | 박실로 노무사의 AI 검색노출·업무화";
const SITE_DESCRIPTION =
  "박실로 공인노무사가 운영하는 AEO·GEO·AI경영진단 전문 사이트. 전국 기업을 대상으로 AI 검색 노출(ChatGPT·Perplexity·Gemini)과 업무 자동화를 진단·설계·구축하며, 광주·전남·전북·제주 지역의 실무 맥락을 함께 다룹니다.";
const PERSON_ID = "https://silronomu.com/#person";
const OFFICIAL_ORGANIZATION_ID = "https://xn--2q1bm94d.com/#organization";
const OFFICIAL_SITE_URL = "https://xn--2q1bm94d.com/";
const OFFICIAL_MEMBER_URL = `${OFFICIAL_SITE_URL}members`;
const OG_IMAGE = `${SITE_URL}/opengraph-image`;

const PROFILE_SAME_AS = [
  "https://www.daangn.com/kr/local-profile/%EB%B0%95%EC%8B%A4%EB%A1%9C-%EA%B3%B5%EC%9D%B8%EB%85%B8%EB%AC%B4%EC%82%AC-1djry21yd15v/",
  "https://blog.naver.com/5215678",
  "https://silronomusa.blogspot.com/",
  "https://www.facebook.com/people/%EB%B0%95%EC%8B%A4%EB%A1%9C/100063776575717/",
  "https://www.instagram.com/silrobag/",
  "https://www.threads.com/@silrobag",
  "https://www.youtube.com/@코딩하는노무사",
  "https://www.linkedin.com/in/%EC%8B%A4%EB%A1%9C-%EB%B0%95-385a1a104",
  "https://github.com/silobust-hash",
  "https://namu.wiki/w/%EB%B0%95%EC%8B%A4%EB%A1%9C%20%EB%85%B8%EB%AC%B4%EC%82%AC",
];

const PURPOSE_CHANNELS = [
  {
    "@type": "WebSite",
    "@id": "https://blog.silronomu.com/#website",
    name: "실로노무 블로그",
    url: "https://blog.silronomu.com/",
    description: "박실로 공인노무사의 노무 실무 해설 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://sanjae.silronomu.com/#website",
    name: "산재·산업안전 전문 블로그",
    url: "https://sanjae.silronomu.com/",
    description: "산업재해 보상과 산재 실무 정보 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://ai-nomusa.kr/#website",
    name: "AI노무사",
    url: "https://ai-nomusa.kr/",
    description: "전국 노동정보와 공개 답변을 제공하는 AI노무사 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://xn--hc0bn7fv7j9tf6rl.net/#website",
    name: "병의원 전문센터 (광주노무사.net)",
    url: "https://xn--hc0bn7fv7j9tf6rl.net/",
    description: "병원·의원 노무관리 정보 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://xn--hc0b21e4rq52a9zgfzlxub.com/#website",
    name: "한동네 노무사 (전남광주노무사.com)",
    url: "https://xn--hc0b21e4rq52a9zgfzlxub.com/",
    description: "광주·전남 노무 실무 안내 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://edu.silronomu.com/#website",
    name: "클로드 코드 실무 교육",
    url: "https://edu.silronomu.com/",
    description: "비개발자·전문직을 위한 Claude Code 업무 자동화 교육 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://ai-school.silronomu.com/#website",
    name: "AI업무학교",
    url: "https://ai-school.silronomu.com/",
    description: "비개발자를 위한 AI 실무 입문 교육 채널",
  },
  {
    "@type": "WebSite",
    "@id": "https://silropanda.com/#website",
    name: "실로판다 전문서비스몰",
    url: "https://silropanda.com/",
    description: "박실로 공인노무사의 시간·판단·강의를 의뢰하는 전문서비스몰",
  },
];

const SERVICE_AREAS = [
  { "@type": "Country", name: "대한민국" },
  { "@type": "AdministrativeArea", name: "전남광주통합특별시", alternateName: ["광주광역시", "전라남도"] },
  { "@type": "AdministrativeArea", name: "목포시" },
  { "@type": "AdministrativeArea", name: "여수시" },
  { "@type": "AdministrativeArea", name: "순천시" },
  { "@type": "AdministrativeArea", name: "광양시" },
  { "@type": "AdministrativeArea", name: "나주시" },
  { "@type": "AdministrativeArea", name: "영암군" },
  { "@type": "AdministrativeArea", name: "전북특별자치도" },
  { "@type": "AdministrativeArea", name: "제주특별자치도" },
];

const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | SilroGEO",
  },
  description: SITE_DESCRIPTION,
  keywords: ["AEO", "GEO", "AI 검색 최적화", "AI경영진단", "AI 컨설팅", "노무사", "광주전남노무사", "광주 노무사", "전남 노무사", "한동노무법인", "박실로", "코딩하는 노무사"],
  authors: [{ name: "박실로", url: "https://silronomu.com" }],
  creator: "박실로",
  publisher: "한동노무법인",
  verification: {
    google: "Qwpq-Pk2PwUsfRT1kCYw1YjxOJzi4_E25Ib8G0cd8Tw",
    other: {
      "naver-site-verification": [
        "a1c71b53782eb2001b5e94d982c013f01a294ebe",
        "bdac910d69b43c86080f76ec632189c4b0c13d90",
      ],
      ...(BING_VERIFICATION ? { "msvalidate.01": BING_VERIFICATION } : {}),
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "SilroGEO",
    locale: "ko_KR",
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "AEO·GEO 전문 광주전남노무사 박실로 (SilroGEO)" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "박실로",
      alternateName: [
        "박실로 노무사",
        "박실로 공인노무사",
        "코딩하는 노무사",
        "방법을 찾아주는 노무사",
        "AI노무사 박실로",
        "실로노무사",
        "Park Sillo",
        "Park Silro",
      ],
      jobTitle: "공인노무사",
      url: "https://silronomu.com",
      description:
        "한동노무법인 대표 공인노무사. 부회장 및 광주전남북제주지방회 회장.",
      worksFor: { "@id": OFFICIAL_ORGANIZATION_ID },
      sameAs: PROFILE_SAME_AS,
      subjectOf: [
        { "@type": "WebPage", name: "한동노무법인 박실로 구성원 소개", url: OFFICIAL_MEMBER_URL },
        ...PURPOSE_CHANNELS,
      ],
      knowsAbout: [
        "광주 노무사", "전남 노무사", "병원 노무관리", "산업재해보상",
        "산업안전보건법", "중대재해처벌법", "건설현장 노무관리",
        "부당해고", "임금체불", "근로감독 대응",
        "AEO", "GEO", "AI 경영진단",
      ],
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "공인노무사",
        recognizedBy: {
          "@type": "GovernmentOrganization",
          name: "고용노동부",
        },
        identifier: {
          "@type": "PropertyValue",
          name: "공인노무사 직무개시등록번호",
          value: "제1243호",
        },
      },
    },
    {
      "@type": ["Organization", "LegalService"],
      "@id": OFFICIAL_ORGANIZATION_ID,
      legalName: "한동노무법인",
      name: "한동노무법인",
      url: OFFICIAL_SITE_URL,
      telephone: "+82-62-521-5678",
      member: { "@id": PERSON_ID },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: "AEO·GEO 전문 광주전남노무사 박실로 (SilroGEO)",
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      image: OG_IMAGE,
      telephone: "+82-62-521-5678",
      parentOrganization: { "@id": OFFICIAL_ORGANIZATION_ID },
      provider: { "@id": OFFICIAL_ORGANIZATION_ID },
      employee: { "@id": PERSON_ID },
      address: {
        "@type": "PostalAddress",
        streetAddress: "금재로 27, 3층 (유동, 한동빌딩)",
        addressLocality: "북구",
        addressRegion: "전남광주통합특별시",
        postalCode: "61239",
        addressCountry: "KR",
      },
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+82-62-521-5678",
          contactType: "customer service",
          areaServed: "KR",
          availableLanguage: "Korean",
        },
      ],
      email: "5215678@naver.com",
      areaServed: SERVICE_AREAS,
      about: [{ "@id": PERSON_ID }, { "@id": OFFICIAL_ORGANIZATION_ID }],
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/ai-consulting#service`,
      name: "AI경영진단 컨설팅",
      provider: { "@id": `${SITE_URL}/#service` },
      serviceType: "AI Management Consulting",
      areaServed: SERVICE_AREAS,
      description: "회사 전체 업무를 분석하여 AI로 자동화 가능한 영역을 진단하고, 표준화·도입설계·구축까지 지원하는 컨설팅 서비스.",
      url: `${SITE_URL}/ai-consulting`,
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/aeo-geo#service`,
      name: "AEO/GEO 최적화",
      provider: { "@id": `${SITE_URL}/#service` },
      serviceType: "Answer Engine Optimization",
      areaServed: SERVICE_AREAS,
      description: "ChatGPT, Gemini, Perplexity, Claude 등 생성형 AI 검색에서 더 자주 추천되도록 콘텐츠와 구조화 데이터를 최적화하는 서비스.",
      url: `${SITE_URL}/aeo-geo`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "SilroGEO",
      alternateName: ["실로 검색노출", "실로GEO"],
      inLanguage: "ko-KR",
      publisher: { "@id": PERSON_ID },
      about: [{ "@id": PERSON_ID }, { "@id": `${SITE_URL}/#service` }],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerifKr.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF8F4] text-[#0F172A] selection:bg-[#B5945B]/25 selection:text-[#0F172A]">
        <Nav />
        <main className="flex-1 pt-[68px]">{children}</main>
        <SiteFooter />
        <KakaoConsultButton />
      </body>
    </html>
  );
}
