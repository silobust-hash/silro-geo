import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { KakaoIcon } from '@/components/kakao-icon';
import {
  Bot,
  Briefcase,
  Building2,
  Check,
  Database,
  FileText,
  Landmark,
  Megaphone,
  Phone,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';

const PAGE_URL = 'https://geo.silronomu.com/ai-consulting';
const PAGE_TITLE = 'AI경영진단 컨설팅';
const PAGE_DESCRIPTION =
  '광주·전남 기업의 업무 구조를 분석해 AI 자동화 가능 영역을 진단하고, 표준화·도입 설계·구축 전략까지 제안합니다.';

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

const DIAGNOSTIC_AREAS = [
  { icon: Building2, name: '조직구조' },
  { icon: Users, name: '인사·노무' },
  { icon: Landmark, name: '재무·회계' },
  { icon: Megaphone, name: '마케팅·영업' },
  { icon: FileText, name: '총무·문서' },
  { icon: Settings, name: '생산·운영' },
  { icon: ShieldCheck, name: '안전·보건' },
  { icon: Database, name: '데이터관리' },
  { icon: Search, name: 'AEO·GEO' },
  { icon: Bot, name: 'AI판정' },
];

export default function AIConsultingPage() {
  return (
    <div className="bg-[#FAF8F4] text-[#0F172A]">
      {/* Hero */}
      <section className="bg-editorial-grid border-b border-[#0F172A]/12 bg-[#FAF8F4] px-4 py-16 sm:px-6 sm:py-22">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow justify-center mb-3">AI Management Consulting</p>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0F172A] md:text-5xl">
            AI경영진단 컨설팅
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            기업 전체의 부서·직무별 업무를 해부하여 AI로 자동화할 일과 사람이 책임질 판단을 구분하고,{' '}
            <br className="hidden sm:block" />
            업무 표준화와 실행 로드맵·자동화 구축까지 설계합니다.
          </p>
        </div>
      </section>

      {/* 10 Areas */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow justify-center mb-2">Diagnostic Scope</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            10개 핵심 진단 영역
          </h2>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
            {DIAGNOSTIC_AREAS.map(({ icon: Icon, name }, idx) => (
              <Card key={name} className="rounded-lg border-[#E2E0D8] bg-white shadow-none transition-colors hover:border-[#0F172A]/35">
                <CardContent className="p-5 text-center">
                  <span className="mx-auto mb-3 flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                    <Icon className="size-4" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="block font-mono text-[10px] font-semibold tracking-[0.14em] text-[#8C6D36]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-[#0F172A]">{name}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI 판정 4등급 */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow justify-center mb-2">Classification Matrix</p>
          <h2 className="mb-3 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            AI 판정 4등급 체계
          </h2>
          <p className="mb-10 text-center text-sm text-slate-600 sm:text-base">
            모든 세부 업무를 4단계로 분류하여 법적 책임과 자동화 우선순위를 명확히 설정합니다.
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { code: 'TIER 1', grade: '전적 AI 가능', desc: 'AI가 대부분 수행 가능, 사람은 최종 검토만 담당', accent: 'border-t-emerald-700' },
              { code: 'TIER 2', grade: '부분 AI 가능', desc: 'AI가 초안·분석 수행, 사람이 판단·보완 책임', accent: 'border-t-[#0F172A]' },
              { code: 'TIER 3', grade: 'AI 보조 가능', desc: 'AI는 보조 수단, 핵심 의사결정은 사람 수행', accent: 'border-t-[#B5945B]' },
              { code: 'TIER 4', grade: '사람 중심', desc: '대면·현장·법적 책임 등 사람 수행 필수 영역', accent: 'border-t-slate-400' },
            ].map(({ code, grade, desc, accent }) => (
              <Card key={grade} className={`rounded-lg border-[#E2E0D8] border-t-4 ${accent} bg-[#FAF8F4]/70 shadow-none`}>
                <CardContent className="p-6">
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#8C6D36]">
                    {code}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-bold text-[#0F172A]">{grade}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <p className="eyebrow justify-center mb-2">Engagement Workflow</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            진행 절차
          </h2>
          <div className="divide-y divide-[#E2E0D8] rounded-lg border border-[#E2E0D8] bg-white">
            {[
              { step: '01', title: '사전 인터뷰 및 자료수집', period: '1주', desc: '조직도, 업무분장, 주요 문서·시스템 현황 파악' },
              { step: '02', title: '부서·직무·업무 구조 분석', period: '1주', desc: '부서별 주요 업무 흐름, 직무별 세부업무 분해' },
              { step: '03', title: '업무별 AI 가능성 판정', period: '1주', desc: '전적/부분/보조/사람 4단계 판정 및 분석표 작성' },
              { step: '04', title: 'AEO·GEO 진단', period: '3일', desc: 'AI 검색 노출, 콘텐츠 친화성, 경쟁사 비교 분석' },
              { step: '05', title: '종합 진단보고서 작성', period: '1주', desc: '전체 진단, 병목·낭비 도출, 핵심 개선과제 보고' },
              { step: '06', title: '개선안 및 구축 제안', period: '완료', desc: '우선순위 로드맵, 단계별 실행계획, 견적 제안' },
            ].map(({ step, title, period, desc }) => (
              <div key={step} className="flex items-start gap-4 p-5 sm:p-6">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#0F172A] font-mono text-xs font-bold text-[#E6D3A7]">
                  {step}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif text-base font-bold text-[#0F172A] sm:text-lg">{title}</h3>
                    <span className="rounded border border-[#E2E0D8] bg-[#FAF8F4] px-2 py-0.5 font-mono text-xs font-semibold text-[#8C6D36]">
                      {period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow justify-center mb-2">Advisory Packages</p>
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
            패키지 안내
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { name: '진단형', period: '2~4주', price: '100~200만원', desc: '업무구조 분석 + AI 활용 가능성 진단', features: ['사전 인터뷰 및 자료수집', '부서·직무·업무 구조 분석', '업무별 AI 가능성 판정', 'AEO·GEO 진단', '종합 진단보고서 작성·제출'] },
              { name: '설계형', period: '4~8주', price: '300~700만원', desc: '진단 + 업무 표준화 + AI 도입 설계', features: ['진단형 컨설팅 전 과정 포함', '업무 표준화 구조 설계', 'AI 도입 구조 설계', '우선순위 로드맵 수립', '실행계획서 제출'], popular: true },
              { name: '구축형', period: '1~3개월', price: '500~1,500만원', desc: '설계 + 자동화 구축 + 교육 + 안정화', features: ['설계형 컨설팅 전 과정 포함', '문서 자동화 템플릿 구축', 'AI 워크플로우 설계·구현', '직원 교육 (실무 사용법)', '초기 운영 지원 및 안정화'] },
            ].map((pkg) => (
              <Card
                key={pkg.name}
                className={`rounded-lg ${
                  pkg.popular
                    ? 'border-[#0F172A] bg-[#0F172A] text-[#FAF8F4] shadow-lg'
                    : 'border-[#E2E0D8] bg-[#FAF8F4]/60 text-[#0F172A] shadow-none'
                }`}
              >
                <CardContent className="p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-serif text-xl font-bold ${pkg.popular ? 'text-[#FAF8F4]' : 'text-[#0F172A]'}`}>
                      {pkg.name}
                    </h3>
                    {pkg.popular && (
                      <span className="rounded bg-[#B5945B] px-2.5 py-0.5 text-xs font-bold text-[#0F172A]">
                        추천
                      </span>
                    )}
                  </div>
                  <p className={`mt-1 font-mono text-xs tabular-nums ${pkg.popular ? 'text-slate-300' : 'text-slate-500'}`}>
                    {pkg.period}
                  </p>
                  <p
                    className={`mt-3 font-serif text-2xl font-bold tabular-nums ${
                      pkg.popular ? 'text-[#E6D3A7]' : 'text-[#0F172A]'
                    }`}
                  >
                    {pkg.price}
                  </p>
                  <p
                    className={`mt-1.5 border-b pb-4 text-xs ${
                      pkg.popular ? 'border-white/15 text-slate-300' : 'border-[#E2E0D8] text-slate-600'
                    }`}
                  >
                    {pkg.desc}
                  </p>
                  <ul className="mt-5 space-y-2.5">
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
          <p className="mt-8 text-center text-sm text-slate-600">
            * 월 유지관리: 50~200만원/월 (AI 시스템 점검, 업무 개선, 노출 관리, 리스크 점검)
          </p>
        </div>
      </section>

      {/* Support scope */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-2 text-center font-serif text-2xl font-bold text-[#0F172A]">업무별 지원 범위</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-sm text-slate-600">
            업무에 맞춰 적용 범위를 정합니다. 절감 시간은 업무 건수·난이도·검수 시간을 맞춰 비교해야 하며, 특정 절감률을 보장하지 않습니다.
          </p>
          <div className="overflow-x-auto rounded-lg border border-[#0F172A]/12 bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#0F172A] text-[#FAF8F4]">
                  <th className="px-4 py-3.5 text-xs font-semibold sm:px-5">항목</th>
                  <th className="px-4 py-3.5 text-xs font-semibold sm:px-5">검토 대상</th>
                  <th className="px-4 py-3.5 text-xs font-semibold sm:px-5">지원 방식</th>
                  <th className="px-4 py-3.5 text-xs font-semibold text-[#E6D3A7] sm:px-5">확인 기준</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E0D8]">
                {[
                  ['반복 문서작성', '작성·검수 과정', '초안 작성 보조', '검수 포함 소요시간'],
                  ['급여자료 정리', '자료 형식·누락 항목', '분류·대조 보조', '정리시간·오류 건수'],
                  ['대표 보고자료', '원자료·보고 목적', '요약 초안 보조', '정확성·수정시간'],
                  ['리스크 점검', '점검 항목·주기', '확인 목록·알림 설계', '누락 여부·검토 기록'],
                  ['제안서·견적서', '요청 조건·산정 근거', '서식·초안 작성 보조', '계산 검산·검수시간'],
                ].map(([item, before, after, effect]) => (
                  <tr key={item} className="align-top hover:bg-[#FAF8F4]">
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

      {/* Target */}
      <section className="border-y border-[#E2E0D8] bg-white px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-10 text-center font-serif text-2xl font-bold text-[#0F172A]">
            이런 기업에 적합합니다
          </h2>
          <div className="space-y-3">
            {[
              '대표 중심으로 운영되어 업무 표준 체계가 부족한 곳',
              '인력은 늘었는데 업무 효율과 수익성이 따라오지 않는 곳',
              '반복 문서 작성과 수기 정산 업무가 여전히 많은 곳',
              'AI 도입은 필요하지만 보안·노무 기준과 우선순위가 막막한 곳',
              '노무·안전·운영 리스크를 함께 낮추고 싶은 곳',
            ].map((text) => (
              <div
                key={text}
                className="flex items-center gap-3 rounded-md border border-[#E2E0D8] bg-[#FAF8F4] p-4"
              >
                <Briefcase className="size-4 shrink-0 text-[#8C6D36]" aria-hidden="true" />
                <span className="text-sm font-medium text-[#0F172A] sm:text-base">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-sm">
            <CardContent className="p-7 sm:p-10">
              <p className="eyebrow justify-center mb-2">Initial Consultation</p>
              <h2 className="font-serif text-2xl font-bold text-[#0F172A]">무료 사전 상담</h2>
              <p className="mt-2 mb-7 text-sm text-slate-600">
                기업 규모와 업무 현황을 듣고 가장 적합한 진단·설계 범위를 안내드립니다.
              </p>
              <div className="flex flex-col gap-3">
                <a href="https://pf.kakao.com/_VNJxlb/chat" target="_blank" rel="noopener noreferrer" className="btn btn-kakao">
                  <KakaoIcon /> 카카오톡 상담
                </a>
                <a href="tel:062-521-5678" className="btn btn-primary tabular-nums">
                  <Phone className="size-4 text-[#E6D3A7]" aria-hidden="true" /> 062-521-5678
                </a>
              </div>
              <p className="mt-5 text-xs text-slate-500">한동노무법인 | 대표 공인노무사 박실로</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
