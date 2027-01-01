import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { KakaoIcon } from '@/components/kakao-icon';
import { ArrowRight, Check, Phone } from 'lucide-react';

const PAGE_URL = 'https://geo.silronomu.com/aeo-geo';
const PAGE_TITLE = 'AEO·GEO 최적화';
const PAGE_DESCRIPTION =
  'ChatGPT·Gemini·Perplexity 등 AI 검색에서 기업이 더 정확히 이해되고 인용되도록 콘텐츠와 구조화 데이터를 진단·개선합니다.';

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

export default function AeoGeoPage() {
  return (
    <div className="bg-[#FAF8F4] text-[#0F172A]">
      {/* Hero */}
      <section className="bg-editorial-grid border-b border-[#0F172A]/12 bg-[#FAF8F4] px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow justify-center mb-3">AEO / GEO Optimization</p>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0F172A] md:text-5xl">
            AEO·GEO 최적화
          </h1>
          <p className="mx-auto mt-5 mb-8 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            ChatGPT, Gemini, Perplexity, Google AI Overview에 질문했을 때{' '}
            <br className="hidden sm:block" />
            AI가 귀사를 신뢰할 수 있는 출처로 먼저 인용하도록 콘텐츠와 엔티티 구조를 설계합니다.
          </p>
          <Link href="/diagnose" className="btn btn-primary px-8">
            <span>무료 진단 시작</span>
            <ArrowRight className="size-4 text-[#E6D3A7]" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Why AEO/GEO & Practice Philosophy */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-none">
            <CardContent className="p-7 sm:p-8">
              <p className="eyebrow mb-2.5">Why Now</p>
              <h2 className="font-serif text-xl font-bold text-[#0F172A]">
                왜 AEO·GEO가 필요한가요?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                &ldquo;광주 노무사 추천해줘&rdquo;, &ldquo;요양병원 노무관리 잘하는 곳&rdquo;을 AI에 물으면
                생성형 엔진이 요약해 추천하는 소수의 기관이 의사결정의 첫 후보가 됩니다. 이제는 검색 목록을
                넘기는 시대를 넘어 <strong className="font-semibold text-[#0F172A]">AI가 답을 골라주는 시대</strong>입니다.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                AEO(Answer Engine Optimization)는 답변 선택 전략이며, GEO(Generative Engine Optimization)는
                인용 신뢰도를 높이는 기술·콘텐츠 최적화 전략입니다.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-lg border-[#0F172A] bg-[#0F172A] text-[#FAF8F4] shadow-none">
            <CardContent className="p-7 sm:p-8">
              <p className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[#E6D3A7]">
                Field-Tested Methodology
              </p>
              <h2 className="mt-2.5 font-serif text-xl font-bold text-[#FAF8F4]">
                실제 도메인 검증과 법령 기준의 결합
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                한동노무법인 박실로 대표 공인노무사는 직접 코드를 작성해 다수의 법률·노무·산업안전 채널에
                JSON-LD, llms.txt, AI 크롤러 정책, 답변형 콘텐츠 구조를 실험·적용해 왔습니다.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                의료광고법·표시광고법·전문직 광고 규정을 준수하면서도 AI 검색 인용률을 끌어올리는
                실무형 설계를 제공합니다.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 5 AI Platforms */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow justify-center mb-2">Target Engines</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            5대 AI 검색 플랫폼 대응
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {[
              { code: '01', name: 'ChatGPT', desc: 'OpenAI · OAI-SearchBot' },
              { code: '02', name: 'Gemini', desc: 'Google · 엔티티 정합성' },
              { code: '03', name: 'Perplexity', desc: '인용·출처 기반 검색' },
              { code: '04', name: 'Claude', desc: 'Anthropic · ClaudeBot' },
              { code: '05', name: 'AI Overview', desc: 'Google 검색 요약' },
            ].map(({ code, name, desc }) => (
              <Card key={name} className="rounded-lg border-[#E2E0D8] bg-[#FAF8F4]/60 shadow-none">
                <CardContent className="p-5">
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#8C6D36]">
                    {code}
                  </span>
                  <p className="mt-2 font-serif text-base font-bold text-[#0F172A]">{name}</p>
                  <p className="mt-1 text-xs text-slate-600">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Service Cycle */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow justify-center mb-2">Continuous Optimization</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            6단계 최적화 사이클
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {[
              { step: '01', title: '진단', desc: 'URL 실측 분석, AI 노출 현황, 경쟁사 인용 비교' },
              { step: '02', title: '전략', desc: '핵심 질의 전략, 90일 로드맵, Schema 엔티티 설계' },
              { step: '03', title: '실행', desc: 'JSON-LD 구현, 답변형 콘텐츠 제작, 크롤러 최적화' },
              { step: '04', title: '측정', desc: 'AI 답변 점유율(SoV) 추적 및 실측 리포트 발행' },
              { step: '05', title: '개선', desc: '인용 누락 구간 데이터 기반 조정 및 비교 검증' },
              { step: '06', title: '재측정', desc: '개선 효과 확인 후 04~06 단계 주기적 반복' },
            ].map(({ step, title, desc }) => (
              <Card key={step} className="rounded-lg border-[#E2E0D8] bg-white shadow-none">
                <CardContent className="p-6">
                  <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#8C6D36]">
                    PHASE {step}
                  </span>
                  <h3 className="mt-1.5 font-serif text-lg font-bold text-[#0F172A]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-center text-sm font-semibold text-[#8C6D36]">
            04 측정 → 05 개선 → 06 재측정 — 지속적 실측으로 AI 인용 점유율을 관리합니다.
          </p>
        </div>
      </section>

      {/* Packages */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <p className="eyebrow justify-center mb-2">Plans & Pricing</p>
          <h2 className="mb-3 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            패키지 안내
          </h2>
          <p className="mb-10 text-center text-sm text-slate-600 sm:text-base">
            AI가 귀사를 정확히 이해하고 추천하게 만드는 단계별 최적화 플랜
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: '무료 진단', price: '0원', period: '1회', features: ['키워드 3개 분석', '종합 점수 리포트', 'AI 노출 현황 확인', '개선 권고사항'], cta: '무료 진단 시작', href: '/diagnose' },
              { name: 'Basic', price: '월 50만원', period: '3개월~', features: ['키워드 10개', '월 1회 측정', '월간 리포트', 'Schema 기본 구현', '콘텐츠 가이드'] },
              { name: 'Pro', price: '월 150만원', period: '6개월~', features: ['키워드 30개', '격주 측정', '콘텐츠 월 4건', '경쟁사 분석', 'Schema 고급', '카테고리 독점 옵션(+50만)'], popular: true },
              { name: 'Enterprise', price: '월 300만원', period: '12개월~', features: ['키워드 100개+', '주간 측정', '콘텐츠 월 12건+', '실시간 대시보드', '카테고리 독점 포함', '전담 매니저', '위기 대응'] },
            ].map((pkg) => (
              <Card
                key={pkg.name}
                className={`rounded-lg ${
                  pkg.popular
                    ? 'border-[#0F172A] bg-[#0F172A] text-[#FAF8F4] shadow-lg'
                    : 'border-[#E2E0D8] bg-[#FAF8F4]/60 text-[#0F172A] shadow-none'
                }`}
              >
                <CardContent className="flex h-full flex-col justify-between p-6">
                  <div>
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
                    <p className={`mt-1 font-mono text-xs tabular-nums ${pkg.popular ? 'text-slate-300' : 'text-slate-500'}`}>
                      {pkg.period}
                    </p>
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
                  </div>
                  {pkg.href && (
                    <Link href={pkg.href} className="btn btn-sm btn-primary mt-6 w-full">
                      {pkg.cta}
                    </Link>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Category Exclusive */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="bg-obsidian-grid rounded-lg border border-[#B5945B]/40 bg-[#0F172A] p-8 text-center text-[#FAF8F4] sm:p-10">
            <span className="inline-block rounded bg-[#B5945B] px-3 py-1 text-xs font-bold text-[#0F172A]">
              독점 수임 원칙
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-[#FAF8F4]">카테고리 독점 모델</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              &ldquo;광주 정형외과 AEO/GEO&rdquo; 등 동일 지역·업종 카테고리의 경쟁사는 동시에 수임하지 않습니다.
              귀사만의 고유 엔티티 경쟁력을 보호합니다.
            </p>
            <p className="mt-4 font-mono text-xs tabular-nums text-[#E6D3A7]">
              Pro + 독점: 월 200만원 · Enterprise: 독점 기본 포함
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-serif text-2xl font-bold text-[#0F172A]">
            AI가 귀사의 전문성을 알고 있을까요?
          </h2>
          <p className="mt-2 mb-8 text-sm text-slate-600">무료 진단으로 지금 바로 확인해보세요.</p>
          <div className="flex flex-col gap-3">
            <Link href="/diagnose" className="btn btn-primary px-8">
              <span>무료 진단 시작</span>
              <ArrowRight className="size-4 text-[#E6D3A7]" aria-hidden="true" />
            </Link>
            <a href="https://pf.kakao.com/_VNJxlb/chat" target="_blank" rel="noopener noreferrer" className="btn btn-kakao">
              <KakaoIcon /> 카카오톡 상담
            </a>
            <a href="tel:062-521-5678" className="btn btn-secondary tabular-nums">
              <Phone className="size-4 text-[#8C6D36]" aria-hidden="true" /> 062-521-5678
            </a>
          </div>
          <p className="mt-6 text-xs text-slate-500">한동노무법인 | 대표 공인노무사 박실로</p>
        </div>
      </section>
    </div>
  );
}
