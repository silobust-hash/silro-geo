import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { KakaoIcon } from '@/components/kakao-icon';
import { AlertCircle, ArrowRight, Building2, Phone, Search } from 'lucide-react';
import { PERSONAS, PERSONA_LIST, type PersonaKey } from '@/lib/personas';

const SITE_URL = 'https://geo.silronomu.com';

export function generateStaticParams() {
  return PERSONA_LIST.map((p) => ({ persona: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ persona: string }>;
}): Promise<Metadata> {
  const { persona } = await params;
  const p = PERSONAS[persona as PersonaKey];
  if (!p) return {};
  return {
    title: p.metaTitle,
    description: p.metaDescription,
    keywords: p.hero.keywords,
    alternates: { canonical: `${SITE_URL}/for/${p.slug}` },
    openGraph: {
      title: p.metaTitle,
      description: p.metaDescription,
      url: `${SITE_URL}/for/${p.slug}`,
      type: 'website',
    },
  };
}

export default async function PersonaPage({
  params,
}: {
  params: Promise<{ persona: string }>;
}) {
  const { persona } = await params;
  const p = PERSONAS[persona as PersonaKey];
  if (!p) notFound();

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: p.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="bg-[#FAF8F4] text-[#0F172A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <section className="bg-editorial-grid border-b border-[#0F172A]/12 bg-[#FAF8F4] px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow justify-center mb-3">{p.badge}</p>
          <h1 className="whitespace-pre-line font-serif text-3xl font-bold leading-tight text-[#0F172A] md:text-5xl">
            {p.hero.headline}
          </h1>
          <p className="mx-auto mt-5 mb-8 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {p.hero.subhead}
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/diagnose" className="btn btn-primary px-8">
              <span>무료 AI 진단 시작</span>
              <ArrowRight className="size-4 text-[#E6D3A7]" aria-hidden="true" />
            </Link>
            <a href="tel:062-521-5678" className="btn btn-secondary px-8 tabular-nums">
              <Phone className="size-4 text-[#8C6D36]" aria-hidden="true" /> 상담 문의 (062-521-5678)
            </a>
          </div>
        </div>
      </section>

      {/* Pains */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow justify-center mb-2">Common Challenges</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] md:text-3xl">
            현장에서 가장 자주 마주하는 병목
          </h2>
          <div className="space-y-3">
            {p.pains.map((pain) => (
              <div
                key={pain}
                className="flex items-start gap-3 rounded-md border border-[#E2E0D8] bg-white p-4"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#8C6D36]" aria-hidden="true" />
                <span className="text-sm leading-relaxed text-[#0F172A] sm:text-base">{pain}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Cases */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow justify-center mb-2">Automation Scenarios</p>
          <h2 className="mb-2 text-center font-serif text-2xl font-bold text-[#0F172A] md:text-3xl">
            AI가 표준화할 수 있는 핵심 업무
          </h2>
          <p className="mb-10 text-center text-xs text-slate-500 sm:text-sm">
            * 일부 도입 사례 기준이며, 조직 규모와 운영 구조에 따라 적용 범위가 달라집니다.
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            {p.aiCases.map((cs) => (
              <Card key={cs.title} className="rounded-lg border-[#E2E0D8] bg-[#FAF8F4]/70 shadow-none">
                <CardContent className="p-6">
                  <h3 className="mb-4 font-serif text-lg font-bold text-[#0F172A]">{cs.title}</h3>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex gap-3">
                      <span className="w-14 shrink-0 font-mono text-xs font-semibold uppercase text-slate-500">
                        Before
                      </span>
                      <span className="text-slate-600">{cs.before}</span>
                    </div>
                    <div className="flex gap-3 border-t border-[#E2E0D8] pt-2.5">
                      <span className="w-14 shrink-0 font-mono text-xs font-semibold uppercase text-[#8C6D36]">
                        After
                      </span>
                      <span className="font-semibold text-[#0F172A]">{cs.after}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow justify-center mb-2">FAQ</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] md:text-3xl">
            자주 묻는 질문
          </h2>
          <div className="space-y-4">
            {p.faqs.map((f) => (
              <Card key={f.q} className="rounded-lg border-[#E2E0D8] bg-white shadow-none">
                <CardContent className="p-6">
                  <h3 className="mb-2.5 flex gap-2 font-serif text-base font-bold text-[#0F172A] sm:text-lg">
                    <span className="font-mono text-[#8C6D36]">Q.</span>
                    <span>{f.q}</span>
                  </h3>
                  <p className="pl-6 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {f.a}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Service Links */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A]">
            함께 검토하는 핵심 자문
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Link href="/ai-consulting" className="group block">
              <Card className="h-full rounded-lg border-[#E2E0D8] bg-[#FAF8F4]/70 shadow-none transition-colors group-hover:border-[#0F172A]/40 group-hover:bg-white">
                <CardContent className="p-6 sm:p-8">
                  <span className="mb-4 flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                    <Building2 className="size-5" strokeWidth={1.65} aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#0F172A]">AI경영진단 컨설팅</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    전체 업무를 분석하여 AI로 맡길 일과 사람이 책임질 일을 구분하고 표준화합니다.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/aeo-geo" className="group block">
              <Card className="h-full rounded-lg border-[#E2E0D8] bg-[#FAF8F4]/70 shadow-none transition-colors group-hover:border-[#0F172A]/40 group-hover:bg-white">
                <CardContent className="p-6 sm:p-8">
                  <span className="mb-4 flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                    <Search className="size-5" strokeWidth={1.65} aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#0F172A]">AEO/GEO 최적화</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    AI 검색에서 더 자주 추천되도록 콘텐츠와 엔티티 구조를 정밀하게 다듬습니다.
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl">
          <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-sm">
            <CardContent className="p-7 text-center sm:p-10">
              <h2 className="font-serif text-2xl font-bold text-[#0F172A]">{p.cta.title}</h2>
              <p className="mt-2 mb-8 text-sm text-slate-600">{p.cta.sub}</p>
              <div className="flex flex-col gap-3">
                <a
                  href="https://pf.kakao.com/_VNJxlb/chat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-kakao"
                >
                  <KakaoIcon /> 카카오톡 상담
                </a>
                <a href="tel:062-521-5678" className="btn btn-primary tabular-nums">
                  <Phone className="size-4 text-[#E6D3A7]" aria-hidden="true" /> 062-521-5678
                </a>
                <Link href="/diagnose" className="btn btn-secondary">
                  무료 AI 진단 시작
                </Link>
              </div>
              <p className="mt-6 text-xs text-slate-500">한동노무법인 | 대표 공인노무사 박실로</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
