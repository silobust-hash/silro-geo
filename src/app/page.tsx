import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { ConsultationForm } from '@/components/consultation-form';
import { HeroScorecard } from '@/components/hero-scorecard';
import { KakaoIcon } from '@/components/kakao-icon';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  HardHat,
  Hospital,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';

const SITE_URL = 'https://geo.silronomu.com';
const SITE_TITLE = 'SilroGEO | 박실로 노무사의 AI 검색노출·업무화';
const SITE_DESCRIPTION =
  '박실로 공인노무사가 운영하는 AEO·GEO·AI경영진단 전문 사이트. 전국 기업을 대상으로 AI 검색 노출과 업무 자동화를 진단·설계·구축하며, 광주·전남·전북·제주 지역의 실무 맥락을 함께 다룹니다.';

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'SilroGEO',
    locale: 'ko_KR',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: 'AEO·GEO 전문 광주전남노무사 박실로 (SilroGEO)',
      },
    ],
  },
};

export default function HomePage() {
  return (
    <div className="bg-[#FAF8F4] text-[#0F172A]">
      {/* Hero — 2-Column B2B Intelligence Architecture */}
      <section className="bg-editorial-grid relative border-b border-[#0F172A]/12 bg-[#FAF8F4] px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          {/* Left Column: Authoritative B2B Executive Narrative */}
          <div className="min-w-0">
            <div className="mb-5 inline-flex max-w-full items-center gap-2.5 border-b border-[#B5945B]/50 pb-2">
              <span className="size-1.5 shrink-0 rounded-full bg-[#B5945B]" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-[0.04em] text-[#8C6D36] sm:text-[13px] sm:tracking-[0.06em]">
                한동노무법인 대표 박실로 공인노무사 · B2B AI 경영진단
              </span>
            </div>

            <h1 className="font-serif text-[1.75rem] font-bold leading-[1.26] tracking-[-0.025em] text-[#0F172A] sm:text-[2.6rem] sm:leading-[1.24] lg:text-[2.95rem]">
              AI 검색에서 먼저 추천받고,
              <br />
              기업의 일하는 방식을 표준화합니다.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-[1.75] text-slate-600 sm:text-[17px]">
              병원장·건설사 대표·중소기업 경영진을 위한 실전형 AEO·GEO 최적화 및 AI 경영진단 자문.
              ChatGPT·Perplexity·Google AI Overview가 귀사를 인용하는 구조를 기술적으로 실측하고,
              노무·안전·문서 업무의 AI 자동화 표준을 설계·구축합니다.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/diagnose" className="btn btn-primary w-full px-6 sm:w-auto sm:px-7">
                <span>무료 AEO·GEO 진단 시작</span>
                <ArrowRight className="size-4 shrink-0 text-[#E6D3A7]" aria-hidden="true" />
              </Link>
              <a href="#consultation" className="btn btn-secondary w-full px-6 sm:w-auto sm:px-7">
                기업 맞춤 상담 문의
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#0F172A]/10 pt-5 text-sm">
              <a
                href="https://silronomu.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet gap-1"
              >
                <span>박실로 공인노무사 소개</span>
                <ArrowUpRight className="size-3.5 text-[#8C6D36]" aria-hidden="true" />
              </a>
              <a
                href="https://xn--2q1bm94d.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet gap-1"
              >
                <span>한동노무법인 공식 홈페이지</span>
                <ArrowUpRight className="size-3.5 text-[#8C6D36]" aria-hidden="true" />
              </a>
              <a
                href="tel:062-521-5678"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold tabular-nums text-[#0F172A] hover:text-[#8C6D36]"
              >
                <Phone className="size-3.5 text-[#8C6D36]" aria-hidden="true" />
                <span>062-521-5678</span>
              </a>
            </div>
          </div>

          {/* Right Column: Live AI Citation Diagnostic Scorecard Preview */}
          <div className="min-w-0 lg:pl-2">
            <HeroScorecard />
          </div>
        </div>
      </section>

      {/* Executive Practice Pillars Strip */}
      <section className="border-b border-[#E2E0D8] bg-white px-4 py-6 sm:px-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-[#E2E0D8]">
          {[
            { code: '01', title: '7대 영역 실측 진단', desc: 'HTML·Schema·크롤러·보안 신호 실측' },
            { code: '02', title: '업종별 리스크 반영', desc: '의료광고법·중처법·근로기준법 정합성' },
            { code: '03', title: 'AI 업무 표준화 구축', desc: '4단계 AI 판정 및 자동화 워크플로우' },
            { code: '04', title: '전국 비대면·현장 대응', desc: '전남광주통합특별시 거점 · 전국 기업 자문' },
          ].map((item, idx) => (
            <div key={item.code} className={idx > 0 ? 'lg:pl-6' : ''}>
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#8C6D36]">
                {item.code}
              </p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{item.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Offerings (SilroGEO 2 Core Advisory Practices) */}
      <section className="px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-2.5">Core Advisory Practices</p>
              <h2 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
                SilroGEO 핵심 자문 영역
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              외부 고객이 AI 검색에서 귀사를 찾는 구조(AEO·GEO)와, 내부 조직이 AI로 일하는 체계(AI경영진단)를 하나의 일관된 기준으로 설계합니다.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Link href="/ai-consulting" className="group block">
              <Card className="h-full rounded-lg border-[#0F172A]/12 bg-white shadow-none transition-all duration-200 group-hover:border-[#0F172A]/40 group-hover:shadow-md">
                <CardContent className="flex h-full flex-col justify-between p-7 sm:p-9">
                  <div>
                    <div className="mb-6 flex items-center justify-between border-b border-[#E2E0D8] pb-4">
                      <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[#8C6D36]">
                        PRACTICE 01
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                        <Building2 className="size-5" strokeWidth={1.65} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#0F172A]">
                      AI경영진단 컨설팅
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                      회사 전체의 부서·직무별 업무를 분해하여 AI가 수행할 영역과 사람이 책임질 법적·현장 판단을 구분하고, 문서 자동화와 실행 체계 구축까지 지원합니다.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {['10대 영역 업무 분석', 'AI 활용 4등급 판정', '자동화 워크플로우 구축'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#E2E0D8] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-8 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] group-hover:text-[#8C6D36]">
                    <span>AI경영진단 상세 보기</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/aeo-geo" className="group block">
              <Card className="h-full rounded-lg border-[#0F172A]/12 bg-white shadow-none transition-all duration-200 group-hover:border-[#0F172A]/40 group-hover:shadow-md">
                <CardContent className="flex h-full flex-col justify-between p-7 sm:p-9">
                  <div>
                    <div className="mb-6 flex items-center justify-between border-b border-[#E2E0D8] pb-4">
                      <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[#8C6D36]">
                        PRACTICE 02
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                        <Search className="size-5" strokeWidth={1.65} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#0F172A]">
                      AEO / GEO 최적화
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                      ChatGPT, Gemini, Perplexity, Google AI Overview 등 생성형 AI 검색에서 귀사가 신뢰할 수 있는 출처로 정확히 이해·인용되도록 엔티티와 콘텐츠를 설계합니다.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {['AI 인용 구조 실측', 'Schema·JSON-LD 구현', 'llms.txt · 콘텐츠 구조화'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#E2E0D8] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-8 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] group-hover:text-[#8C6D36]">
                    <span>AEO/GEO 최적화 상세 보기</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Industry Solutions (병원 · 건설 · 중소기업) */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-2.5">Sector Solutions</p>
              <h2 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
                업종별 맞춤 솔루션
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              업종마다 규제와 반복 업무의 병목이 다릅니다. 한동노무법인의 현장 노무·산업안전 실무 경험을 바탕으로 업종별 AI 도입 기준을 제시합니다.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                href: '/for/hospital',
                code: 'SECTOR 01',
                icon: Hospital,
                title: '병원·의원',
                sub: '의원 · 종합병원 · 요양병원 · 한의원',
                desc: '교대근무표, 당직·야간수당, 요양보호사 처우개선비 정산 자동화와 의료광고법 준수 AEO 구조화를 함께 설계합니다.',
              },
              {
                href: '/for/construction',
                code: 'SECTOR 02',
                icon: HardHat,
                title: '건설·시공',
                sub: '종합건설 · 전문건설 · 현장 관리',
                desc: '중대재해처벌법 증빙 문서, 일용직 노임·4대보험 정산, 위험성평가 기록 체계를 통합 표준화합니다.',
              },
              {
                href: '/for/sme',
                code: 'SECTOR 03',
                icon: Building2,
                title: '중소기업·스타트업',
                sub: '제조 · 유통 · 전문서비스 기업',
                desc: '대표 1인 의존형 운영에서 벗어나 급여·계약·보고서 자동화와 AI 검색 브랜드 노출 구조를 동시에 구축합니다.',
              },
            ].map((sector) => {
              const Icon = sector.icon;
              return (
                <Link key={sector.href} href={sector.href} className="group block">
                  <Card className="h-full rounded-lg border-[#E2E0D8] bg-[#FAF8F4]/60 shadow-none transition-all duration-200 group-hover:border-[#0F172A]/40 group-hover:bg-white group-hover:shadow-sm">
                    <CardContent className="flex h-full flex-col justify-between p-6 sm:p-7">
                      <div>
                        <div className="mb-5 flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#8C6D36]">
                            {sector.code}
                          </span>
                          <span className="flex size-10 items-center justify-center rounded-md border border-[#0F172A]/12 bg-white text-[#0F172A]">
                            <Icon className="size-5" strokeWidth={1.65} aria-hidden="true" />
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-bold text-[#0F172A]">{sector.title}</h3>
                        <p className="mt-1 text-xs font-medium text-[#8C6D36]">{sector.sub}</p>
                        <p className="mt-4 text-sm leading-relaxed text-slate-600">{sector.desc}</p>
                      </div>
                      <div className="mt-6 flex items-center gap-1.5 border-t border-[#E2E0D8] pt-4 text-xs font-semibold text-[#0F172A] group-hover:text-[#8C6D36]">
                        <span>업종 가이드 확인</span>
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deep Obsidian Navy Mid-Page Diagnostic Banner */}
      <section className="bg-obsidian-grid border-b border-[#B5945B]/25 bg-[#0F172A] px-4 py-16 text-[#FAF8F4] sm:px-6 sm:py-20">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-[0.16em] uppercase text-[#E6D3A7]">
              Live Technical Audit · Free
            </p>
            <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-[#FAF8F4] sm:text-3xl">
              AI가 귀사의 전문성을 정확히 설명하고 있습니까?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              URL을 입력하면 원본 HTML, Schema.org, AI 크롤러 허용 여부, llms.txt, 보안 헤더 7대 영역을 실측하고 바로 적용할 개선 코드를 제공합니다.
            </p>
          </div>
          <Link
            href="/diagnose"
            className="btn btn-gold shrink-0 px-8 font-bold"
          >
            <span>무료 진단 시작</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* AI경영진단 Packages */}
      <section className="px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="eyebrow justify-center mb-2.5">AI Management Consulting</p>
            <h2 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
              AI경영진단 컨설팅 패키지
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              기업 규모와 자동화 목표에 맞춰 진단·설계·구축 단계를 선택할 수 있습니다.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                name: '진단형',
                period: '2~4주',
                price: '100~200만원',
                features: ['사전 인터뷰', '업무 구조 분석', 'AI 활용 가능성 판정', 'AEO·GEO 진단', '종합 보고서'],
              },
              {
                name: '설계형',
                period: '4~8주',
                price: '300~700만원',
                features: ['진단형 전 과정 포함', '업무 표준화 설계', 'AI 도입 구조 설계', '우선순위 로드맵', '실행계획서'],
                popular: true,
              },
              {
                name: '구축형',
                period: '1~3개월',
                price: '500~1,500만원',
                features: ['설계형 전 과정 포함', '문서 자동화 구축', 'AI 워크플로우 구현', '직원 교육', '초기 운영 안정화'],
              },
            ].map((pkg) => (
              <Card
                key={pkg.name}
                className={`relative rounded-lg transition-shadow ${
                  pkg.popular
                    ? 'border-[#0F172A] bg-[#0F172A] text-[#FAF8F4] shadow-lg'
                    : 'border-[#E2E0D8] bg-white text-[#0F172A] shadow-none'
                }`}
              >
                <CardContent className="p-7">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-serif text-xl font-bold ${pkg.popular ? 'text-[#FAF8F4]' : 'text-[#0F172A]'}`}>
                      {pkg.name}
                    </h3>
                    {pkg.popular ? (
                      <span className="rounded bg-[#B5945B] px-2.5 py-0.5 text-xs font-bold text-[#0F172A]">
                        추천
                      </span>
                    ) : (
                      <span className="font-mono text-xs tabular-nums text-slate-500">{pkg.period}</span>
                    )}
                  </div>
                  {pkg.popular && (
                    <p className="mt-1 font-mono text-xs tabular-nums text-slate-300">{pkg.period}</p>
                  )}
                  <p
                    className={`mt-4 border-b pb-5 font-serif text-2xl font-bold tabular-nums ${
                      pkg.popular
                        ? 'border-white/15 text-[#E6D3A7]'
                        : 'border-[#E2E0D8] text-[#0F172A]'
                    }`}
                  >
                    {pkg.price}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {pkg.features.map((f) => (
                      <li
                        key={f}
                        className={`flex items-start gap-2.5 text-sm ${
                          pkg.popular ? 'text-slate-200' : 'text-slate-600'
                        }`}
                      >
                        <Check
                          className={`mt-0.5 size-4 shrink-0 ${
                            pkg.popular ? 'text-[#E6D3A7]' : 'text-[#8C6D36]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AEO/GEO Packages */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="eyebrow justify-center mb-2.5">AEO / GEO Optimization</p>
            <h2 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
              AEO·GEO 최적화 플랜
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              생성형 AI 답변의 추천 점유율과 엔티티 신뢰도를 지속적으로 관리합니다.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: '무료 진단', price: '0원', features: ['키워드 3개', '1회 분석', '점수 리포트', 'AI 노출 현황'] },
              { name: 'Basic', price: '월 50만원', features: ['키워드 10개', '월 1회 측정', '월간 리포트', '콘텐츠 가이드', 'Schema 기본'] },
              { name: 'Pro', price: '월 150만원', features: ['키워드 30개', '격주 측정', '콘텐츠 월 4건', '경쟁사 분석', 'Schema 고급'], popular: true },
              { name: 'Enterprise', price: '월 300만원', features: ['키워드 100개+', '주간 측정', '콘텐츠 월 12건+', '실시간 대시보드', '카테고리 독점'] },
            ].map((pkg) => (
              <Card
                key={pkg.name}
                className={`rounded-lg ${
                  pkg.popular
                    ? 'border-[#0F172A] bg-[#0F172A] text-[#FAF8F4] shadow-md'
                    : 'border-[#E2E0D8] bg-[#FAF8F4]/60 text-[#0F172A] shadow-none'
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-serif text-lg font-bold ${pkg.popular ? 'text-[#FAF8F4]' : 'text-[#0F172A]'}`}>
                      {pkg.name}
                    </h3>
                    {pkg.popular && (
                      <span className="rounded bg-[#B5945B] px-2 py-0.5 text-[11px] font-bold text-[#0F172A]">
                        인기
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-3 border-b pb-4 font-serif text-2xl font-bold tabular-nums ${
                      pkg.popular
                        ? 'border-white/15 text-[#E6D3A7]'
                        : 'border-[#E2E0D8] text-[#0F172A]'
                    }`}
                  >
                    {pkg.price}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {pkg.features.map((f) => (
                      <li
                        key={f}
                        className={`flex items-start gap-2 text-sm ${
                          pkg.popular ? 'text-slate-200' : 'text-slate-600'
                        }`}
                      >
                        <Check
                          className={`mt-0.5 size-4 shrink-0 ${
                            pkg.popular ? 'text-[#E6D3A7]' : 'text-[#8C6D36]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Support Scope Matrix */}
      <section className="px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <p className="eyebrow justify-center mb-2.5">Verification Scope</p>
            <h2 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
              업무별 지원 범위 및 확인 기준
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
              업무 특성에 맞춰 적용 범위를 설계합니다. 절감 시간은 업무 건수·난이도·검수 시간을 기준으로 비교하며, AI 노출·인용은 서비스별 실제 응답으로 확인합니다.
            </p>
          </div>
          <div className="overflow-x-auto rounded-lg border border-[#0F172A]/12 bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#0F172A] text-[#FAF8F4]">
                  <th className="px-4 py-3.5 text-xs font-semibold tracking-[0.06em] uppercase sm:px-5">항목</th>
                  <th className="px-4 py-3.5 text-xs font-semibold tracking-[0.06em] uppercase sm:px-5">검토 대상</th>
                  <th className="px-4 py-3.5 text-xs font-semibold tracking-[0.06em] uppercase sm:px-5">지원 방식</th>
                  <th className="px-4 py-3.5 text-xs font-semibold tracking-[0.06em] uppercase text-[#E6D3A7] sm:px-5">확인 기준</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E0D8]">
                {[
                  ['반복 문서작성', '작성·검수 과정', '초안 작성 보조', '검수 포함 소요시간'],
                  ['급여자료 정리', '자료 형식·누락 항목', '분류·대조 보조', '정리시간·오류 건수'],
                  ['AI 검색 노출', '콘텐츠·접근성', '구조·정보 정합성 점검', '서비스별 실제 인용'],
                  ['보고자료 작성', '원자료·보고 목적', '요약 초안 보조', '정확성·수정시간'],
                  ['리스크 점검', '점검 항목·주기', '확인 목록·알림 설계', '누락 여부·검토 기록'],
                ].map(([item, before, after, effect]) => (
                  <tr key={item} className="align-top transition-colors hover:bg-[#FAF8F4]">
                    <td className="px-4 py-3.5 text-sm font-semibold text-[#0F172A] sm:px-5">{item}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600 sm:px-5">{before}</td>
                    <td className="px-4 py-3.5 text-sm text-[#0F172A] sm:px-5">{after}</td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-[#8C6D36] sm:px-5">{effect}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6-Step Methodology */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="eyebrow justify-center mb-2.5">Methodology</p>
            <h2 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
              6단계 진행 프로세스
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {[
              { step: '01', title: '사전 인터뷰', desc: '조직도, 업무분장, 현재 시스템 및 핵심 검색어 파악' },
              { step: '02', title: '구조 분석', desc: '부서별·직무별 업무 분해 및 병목 흐름 식별' },
              { step: '03', title: 'AI 판정', desc: '업무별 AI 활용 가능성 4단계 판정 및 책임 경계 설정' },
              { step: '04', title: 'AEO/GEO 진단', desc: 'AI 검색 노출, 구조화 데이터, 경쟁사 인용 비교' },
              { step: '05', title: '보고서 작성', desc: '종합 진단, 핵심 개선과제, 실행 우선순위 매트릭스' },
              { step: '06', title: '구축·실행', desc: '자동화 구현, 임직원 교육, 초기 운영 안정화' },
            ].map(({ step, title, desc }) => (
              <div
                key={step}
                className="rounded-lg border border-[#E2E0D8] bg-[#FAF8F4]/60 p-6"
              >
                <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#8C6D36]">
                  STEP {step}
                </span>
                <h3 className="mt-2 font-serif text-lg font-bold text-[#0F172A]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Executive Consultation Section */}
      <section className="px-4 py-16 sm:px-6 sm:py-22" id="consultation">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="min-w-0 lg:pt-2">
            <p className="eyebrow mb-3">Direct Advisory</p>
            <h2 className="font-serif text-2xl font-bold leading-snug text-[#0F172A] sm:text-3xl">
              현장 실무와 코드로 검증한
              <br />
              기업 맞춤 AI·검색 자문
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-slate-600">
              <p>
                한동노무법인 박실로 대표 공인노무사는 병원·건설·중소기업의 노무·산업안전 자문 현장에 AI 자동화와 AEO·GEO 구조를 직접 설계·적용해 왔습니다.
              </p>
              <p>
                추상적인 이론 대신, 귀사의 실제 홈페이지 구조와 사내 반복 업무를 함께 점검하여 법적 리스크 없이 실행 가능한 개선안을 제안합니다.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { step: '01', title: '현황 검토', desc: '업종·검색어·과제를 먼저 확인합니다.' },
                { step: '02', title: '실측 진단', desc: '도메인·콘텐츠·크롤러 상태를 점검합니다.' },
                { step: '03', title: '우선순위 회신', desc: '실행 가능한 개선안을 이메일로 드립니다.' },
              ].map((item) => (
                <div key={item.step} className="rounded-md border border-[#E2E0D8] bg-white p-4">
                  <span className="font-mono text-[11px] font-bold text-[#8C6D36]">{item.step}</span>
                  <p className="mt-1 text-sm font-bold text-[#0F172A]">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <a
                href="https://silronomu.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-secondary"
              >
                <span>박실로 공인노무사 공식 프로필</span>
                <ArrowUpRight className="size-4 text-[#8C6D36]" aria-hidden="true" />
              </a>
            </div>
          </div>

          <Card className="min-w-0 rounded-lg border-[#0F172A]/15 bg-white shadow-[0_16px_40px_-24px_rgba(15,23,42,0.2)]">
            <CardContent className="p-6 sm:p-8">
              <ConsultationForm
                source="homepage-consultation"
                title="상담 내용을 남기면 실측 의견과 개선 방향을 보내드립니다"
                description="홈페이지, 블로그, AI 검색 인용 가능성과 내부 업무 자동화 우선순위를 검토해 이메일로 회신드립니다."
              />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Direct Contact */}
      <section className="border-t border-[#E2E0D8] bg-white px-4 py-16 sm:px-6" id="contact">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-lg border border-[#0F172A]/12 bg-[#FAF8F4] p-7 sm:p-10">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
              <div className="min-w-0">
                <p className="eyebrow mb-2">Contact Desk</p>
                <h2 className="font-serif text-2xl font-bold text-[#0F172A]">
                  상담·자문·강의 문의
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  전국 비대면 화상 자문 및 전남광주통합특별시 거점 현장 진단을 지원합니다.
                </p>
                <div className="mt-6 space-y-2.5 text-sm text-[#0F172A]">
                  <div className="flex items-center gap-3">
                    <Phone className="size-4 shrink-0 text-[#8C6D36]" aria-hidden="true" />
                    <a href="tel:062-521-5678" className="font-semibold tabular-nums hover:text-[#8C6D36]">
                      062-521-5678
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="size-4 shrink-0 text-[#8C6D36]" aria-hidden="true" />
                    <span className="font-medium">5215678@naver.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="size-4 shrink-0 text-[#8C6D36]" aria-hidden="true" />
                    <span className="text-slate-700">전남광주통합특별시 중심 · 전국 대응</span>
                  </div>
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-3">
                <a
                  href="https://pf.kakao.com/_VNJxlb/chat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-kakao w-full"
                >
                  <KakaoIcon /> 카카오톡 공식 채널 상담
                </a>
                <a href="mailto:5215678@naver.com" className="btn btn-secondary w-full">
                  <Mail className="size-4" aria-hidden="true" /> 이메일 문의 보내기
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Ecosystem & Channel Network (AI노무사 + 기업자문 인사이트) */}
      <section className="border-t border-[#E2E0D8] bg-[#F3EFE6]/70 px-4 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="eyebrow mb-2">Handong Knowledge Ecosystem</p>
            <h2 className="font-serif text-xl font-bold text-[#0F172A] sm:text-2xl">
              한동노무법인 연계 채널 및 인사이트
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            {/* Relocated AI노무사 Cross-Promo Card */}
            <div className="min-w-0 rounded-lg border border-[#0F172A]/12 bg-white p-7 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-[#8C6D36]">
                <ShieldCheck className="size-4" aria-hidden="true" />
                <span>전국 노동정보 채널</span>
              </div>
              <h3 className="mt-2.5 font-serif text-xl font-bold text-[#0F172A]">
                박실로 공인노무사가 검수하는 AI노무사
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                AI노무사는 한동노무법인이 운영하고 박실로 공인노무사가 공개 답변을 검수하는 전국 노동정보 브랜드입니다.
                산재보상, 중대재해 대응, 직장 내 괴롭힘 등 현장 질문을 공식 근거와 함께 정리합니다. 개별 사건의 판단과
                수임 여부는 사실관계와 위임 범위를 확인한 공인노무사가 별도로 결정합니다.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href="https://ai-nomusa.kr/"
                  className="btn btn-sm btn-primary"
                >
                  AI노무사 공식 사이트
                </a>
                <a
                  href="https://ai-nomusa.kr/answers/ai-nomusa-role/"
                  className="btn btn-sm btn-secondary"
                >
                  AI노무사의 역할과 한계
                </a>
                <a
                  href="https://ai-nomusa.kr/guides/"
                  className="btn btn-sm btn-secondary"
                >
                  전국 노무사 선택 가이드
                </a>
              </div>
            </div>

            {/* Corporate Advisory Insight Note */}
            <div className="flex min-w-0 flex-col justify-between rounded-lg border border-[#0F172A]/12 bg-white p-7 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.08em] text-[#8C6D36]">
                  기업자문 인사이트
                </p>
                <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-[#0F172A]">
                  <a
                    href="/notes/corporate-advisory-20261009.html"
                    className="underline decoration-[#B5945B]/60 underline-offset-4 transition-colors hover:text-[#8C6D36]"
                  >
                    검색되는 전문성은 실제 자문업무와 연결돼야 합니다
                  </a>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  “기업자문 노무사”라는 검색어로 기업 담당자가 찾아왔다면, 그다음에는 어떤 업무를 지원하고 무엇을 준비해야 하는지 명확하게 안내해야 합니다.
                </p>
              </div>
              <div className="mt-5 border-t border-[#E2E0D8] pt-4">
                <a
                  href="/notes/corporate-advisory-20261009.html"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#8C6D36]"
                >
                  <span>인사이트 전문 읽기</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
