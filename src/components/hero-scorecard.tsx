'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Globe } from 'lucide-react';

const DIAGNOSTIC_DIMENSIONS = [
  {
    label: 'ChatGPT 인용 구조',
    detail: '두괄식 요약 · FAQPage · 질문형 H2 구조',
    score: 88,
    status: '우수',
  },
  {
    label: 'Google AI Overview',
    detail: '메타·Canonical 정합성 · Sitemap 색인',
    score: 91,
    status: '양호',
  },
  {
    label: 'Schema · 엔티티 정합성',
    detail: 'JSON-LD · Person · Organization · sameAs',
    score: 94,
    status: '검증됨',
  },
  {
    label: 'AI 크롤러 SSR 응답',
    detail: 'GPTBot · ClaudeBot · PerplexityBot · llms.txt',
    score: 96,
    status: '허용됨',
  },
] as const;

export function HeroScorecard() {
  const router = useRouter();
  const [urlInput, setUrlInput] = useState('');

  const handleQuickDiagnose = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = urlInput.trim();
    if (trimmed) {
      router.push(`/diagnose?url=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/diagnose');
    }
  };

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-lg border border-[#0F172A]/15 bg-white shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)]">
      {/* Top Institutional Header */}
      <div className="bg-obsidian-grid border-b border-[#B5945B]/30 bg-[#0F172A] px-4 py-4 text-[#FAF8F4] sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="size-2 shrink-0 rounded-full bg-[#B5945B]" aria-hidden="true" />
            <span className="truncate font-mono text-[11px] font-medium tracking-[0.08em] uppercase text-[#E6D3A7] sm:tracking-[0.1em]">
              AI Citation Scorecard · Preview
            </span>
          </div>
          <span className="shrink-0 rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-300">
            7대 실측 기준
          </span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-400">표준 진단 리포트 예시</p>
            <p className="mt-0.5 font-serif text-base font-bold text-[#FAF8F4] sm:text-lg">
              AEO·GEO 기술 정합성 지수
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <span className="font-serif text-3xl font-bold leading-none text-[#E6D3A7]">92</span>
            <span className="ml-1 text-xs text-slate-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* Diagnostic Dimensions */}
      <div className="divide-y divide-[#E2E0D8]/80 px-4 py-2 sm:px-6">
        {DIAGNOSTIC_DIMENSIONS.map((item) => (
          <div key={item.label} className="py-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#0F172A]">{item.label}</p>
                <p className="mt-0.5 text-xs leading-snug text-slate-500 break-words">{item.detail}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 tabular-nums sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-[#F3EFE6] px-2 py-0.5 text-[11px] font-semibold text-[#8C6D36]">
                  <CheckCircle2 className="size-3 text-[#8C6D36]" aria-hidden="true" />
                  {item.status}
                </span>
                <span className="w-7 text-right font-mono text-sm font-bold text-[#0F172A] sm:w-8">
                  {item.score}
                </span>
              </div>
            </div>
            <div
              className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EFE6]"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F172A] to-[#B5945B]"
                style={{ width: `${item.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Embedded Quick URL Diagnosis Form */}
      <div className="border-t border-[#E2E0D8] bg-[#FAF8F4] px-5 py-4 sm:px-6">
        <form onSubmit={handleQuickDiagnose} className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="hero-quick-url"
              className="text-xs font-semibold tracking-[-0.01em] text-[#0F172A]"
            >
              귀사 도메인 무료 실측 진단
            </label>
            <span className="font-mono text-[11px] text-slate-500">30초 내 리포트</span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Globe
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="hero-quick-url"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://your-company.co.kr"
                className="h-11 w-full rounded-md border border-[#0F172A]/20 bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#0F172A] px-4 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#1E293B]"
            >
              <span>실측 진단</span>
              <ArrowRight className="size-4 text-[#E6D3A7]" aria-hidden="true" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            원본 HTML · JSON-LD · robots.txt · llms.txt · 보안 헤더를 추측 없이 실측합니다.
          </p>
        </form>
      </div>
    </div>
  );
}
