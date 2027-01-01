'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { AiInsightResult } from '@/lib/gemini-advisor';
import {
  AlertCircle,
  CalendarRange,
  Check,
  Copy,
  HelpCircle,
  Sparkles,
  Wand2,
} from 'lucide-react';

function CoverageBadge({ coverage }: { coverage: '충분' | '부분' | '부족' }) {
  if (coverage === '충분') {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        답변 충분
      </span>
    );
  }
  if (coverage === '부분') {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
        부분 보강
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
      답변 부족
    </span>
  );
}

export function DiagnoseAiPanel({
  insight,
  loading = false,
  currentTitle,
  currentDescription,
}: {
  insight?: AiInsightResult | null;
  loading?: boolean;
  currentTitle: string | null;
  currentDescription: string | null;
}) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (loading) {
    return (
      <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-none">
        <CardContent className="space-y-4 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                <Sparkles className="size-5 animate-pulse" aria-hidden />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  Gemini 4 Neon이 심층 분석을 작성 중입니다…
                </h3>
                <p className="text-xs text-slate-600">
                  방금 실측한 7대 영역 결과를 바탕으로 예상 질문 5선·메타 개선안·30일 로드맵을 생성하고 있습니다.
                </p>
              </div>
            </div>
            <Badge className="rounded bg-[#0F172A] text-[#E6D3A7] hover:bg-[#0F172A]">
              모델: gemini-4-neon
            </Badge>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="h-20 animate-pulse rounded-md bg-[#F3EFE6]" />
            <div className="h-20 animate-pulse rounded-md bg-[#F3EFE6]" />
            <div className="h-20 animate-pulse rounded-md bg-[#F3EFE6]" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!insight) return null;

  const copyText = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  if (insight.status !== 'ready' || !insight.data) {
    return (
      <Card className="rounded-lg border-[#E2E0D8] bg-[#FAF8F4]">
        <CardContent className="p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-[#8C6D36]" aria-hidden />
              <h3 className="font-serif text-lg font-bold text-[#0F172A]">Gemini 4 Neon AI 심층 해석</h3>
            </div>
            <Badge variant="outline" className="rounded border-[#0F172A]/20 bg-white text-[#0F172A]">
              연결 모델: {insight.model}
            </Badge>
          </div>
          <div className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#8C6D36]" aria-hidden />
            <p>{insight.notice || 'AI 심층 해석을 불러오지 못해 기술·구조 7대 실측 결과만 먼저 표시했습니다.'}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { data } = insight;

  return (
    <section className="space-y-5">
      <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-sm">
        <CardContent className="space-y-6 p-6 sm:p-7">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E0D8] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                <Sparkles className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#0F172A]">Gemini 4 Neon AI 심층 진단</h3>
                <p className="text-xs text-slate-600">
                  공개 HTML·스키마·크롤러 실측 근거만을 바탕으로 분석했습니다
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded bg-[#0F172A] text-[#E6D3A7] hover:bg-[#0F172A]">
                모델: {insight.model}
              </Badge>
              {insight.cached && (
                <Badge variant="outline" className="rounded bg-white text-slate-600">
                  최근 분석 캐시
                </Badge>
              )}
            </div>
          </div>

          {/* Executive Summary */}
          <div className="rounded-md border border-[#B5945B]/35 bg-[#FAF8F4] p-5">
            <p className="mb-2 text-xs font-semibold tracking-[0.06em] text-[#8C6D36]">핵심 총평</p>
            <p className="text-base leading-relaxed text-[#0F172A]">{data.executiveSummary}</p>
          </div>

          {/* AI Entity Perception */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="mb-2 text-xs font-semibold text-gray-600">
                현재 본문만 읽은 AI의 회사 이해도
              </p>
              <p className="text-sm leading-relaxed text-gray-800">{data.aiEntityPerception}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="mb-2 text-xs font-semibold text-gray-600">
                AI 추천 정확도를 위해 보강할 사실 정보
              </p>
              <ul className="space-y-1.5 text-sm text-gray-700">
                {data.missingEntityFacts.map((fact, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-blue-600" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Meta Title & Description Suggestions */}
          {(data.recommendedTitle || data.recommendedDescription) && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wand2 className="size-4 text-blue-700" aria-hidden />
                  <h4 className="text-base font-bold text-gray-900">검색·AI 노출용 메타태그 개선안</h4>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'meta',
                      `<title>${data.recommendedTitle}</title>\n<meta name="description" content="${data.recommendedDescription}" />`
                    )
                  }
                  className="no-print inline-flex min-h-9 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3.5 text-xs font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-700"
                >
                  {copiedField === 'meta' ? (
                    <>
                      <Check className="size-3.5 text-emerald-600" /> 복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" /> 태그 복사
                    </>
                  )}
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2 text-sm">
                <div className="rounded-lg bg-gray-50 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-gray-500">현재 적용된 값</p>
                  <p className="font-medium text-gray-700">
                    제목: {currentTitle || '(미설정)'}
                  </p>
                  <p className="text-gray-600">
                    설명: {currentDescription || '(미설정)'}
                  </p>
                </div>
                <div className="rounded-lg bg-blue-50/70 p-3.5 space-y-2 ring-1 ring-blue-100">
                  <p className="text-xs font-semibold text-blue-700">Gemini 4 Neon 추천안</p>
                  <p className="font-semibold text-gray-900">제목: {data.recommendedTitle}</p>
                  <p className="text-gray-700">설명: {data.recommendedDescription}</p>
                </div>
              </div>
              {data.metaReason && (
                <p className="text-xs text-gray-600 leading-relaxed">개선 포인트: {data.metaReason}</p>
              )}
            </div>
          )}

          {/* Expected AI Search Questions */}
          {data.expectedQuestions.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="size-4 text-blue-700" aria-hidden />
                <h4 className="text-base font-bold text-gray-900">
                  고객이 AI에 물을 예상 질문 5선 · 현재 답변 준비도
                </h4>
              </div>
              <div className="divide-y divide-gray-100">
                {data.expectedQuestions.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-1 last:pb-0 space-y-1.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-gray-900">
                        Q{idx + 1}. {item.question}
                      </p>
                      <CoverageBadge coverage={item.coverage} />
                    </div>
                    {item.gap && <p className="text-sm text-gray-600 leading-relaxed">{item.gap}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TLDR Rewrite Example */}
          {data.tldrRewriteExample && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-gray-900">
                  AI 인용에 유리한 두괄식 첫 문단 예시
                </h4>
                <button
                  type="button"
                  onClick={() => copyText('tldr', data.tldrRewriteExample)}
                  className="no-print inline-flex min-h-9 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3.5 text-xs font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-700"
                >
                  {copiedField === 'tldr' ? (
                    <>
                      <Check className="size-3.5 text-emerald-600" /> 복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" /> 문단 복사
                    </>
                  )}
                </button>
              </div>
              <p className="rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-800">
                {data.tldrRewriteExample}
              </p>
            </div>
          )}

          {/* 30-day Roadmap */}
          {data.roadmap30Days.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CalendarRange className="size-4 text-blue-700" aria-hidden />
                <h4 className="text-base font-bold text-gray-900">맞춤 30일 실행 로드맵</h4>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {data.roadmap30Days.map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-gray-200 bg-white p-4 space-y-2">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {step.phase}
                    </span>
                    <p className="text-sm font-bold text-gray-900">{step.focus}</p>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-gray-600">
                      {step.tasks.map((task, tIdx) => (
                        <li key={tIdx} className="flex items-start gap-1.5">
                          <span className="text-blue-600">•</span>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
