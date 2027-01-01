'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { KakaoIcon } from '@/components/kakao-icon';
import { ScoreCard } from '@/components/score-card';
import { ScoreBreakdown, type CategoryScore } from '@/components/score-breakdown';
import { DiagnoseRadar } from '@/components/diagnose-radar';
import { DiagnoseAiPanel } from '@/components/diagnose-ai-panel';
import { DiagnoseCodePanel } from '@/components/diagnose-code-panel';
import { ConsultationForm } from '@/components/consultation-form';
import { diagnoseAction } from './actions';
import { generateMarkdownSummary } from '@/lib/snippet-generator';
import type { DiagnosisResult, PriorityLevel, SuggestedPersona } from '@/lib/types';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  FileSearch,
  FileText,
  Globe,
  HardHat,
  Hospital,
  LayoutGrid,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  XCircle,
} from 'lucide-react';

const SAMPLE_SITES = [
  { label: 'geo.silronomu.com', url: 'https://geo.silronomu.com' },
  { label: 'silronomu.com', url: 'https://silronomu.com' },
  { label: 'ai-nomusa.kr', url: 'https://ai-nomusa.kr' },
];

const PERSONA_OPTIONS: Array<{ value: '' | SuggestedPersona; label: string }> = [
  { value: '', label: '업종 자동 감지' },
  { value: 'hospital', label: '병원·의원·한의원' },
  { value: 'construction', label: '건설·시공' },
  { value: 'sme', label: '일반 기업·전문서비스' },
];

const LOADING_STEPS = [
  '원본 HTML·메타태그·보안 응답 헤더 수집 중',
  'JSON-LD 구조화 데이터·시맨틱·본문 답변 구조 분석 중',
  'robots.txt · AI 크롤러(GPTBot·ClaudeBot·PerplexityBot)·sitemap·llms.txt 실측 중',
  'Gemini 4 Neon으로 AI 엔티티 이해도와 30일 개선안 정리 중',
];

const DIAGNOSTIC_PILLARS = [
  { icon: Tag, title: '메타·검색 기본 (15점)', desc: '제목·설명 길이, OG 태그, canonical, 언어 속성 실측' },
  { icon: Code2, title: '구조화 데이터 (20점)', desc: 'JSON-LD 파싱 검증, 조직·인물·FAQPage·sameAs 확인' },
  { icon: Bot, title: 'AI 크롤러·접근성 (15점)', desc: 'GPTBot·ClaudeBot·PerplexityBot·Yeti 허용 여부 및 llms.txt·SSR 확인' },
  { icon: FileText, title: '콘텐츠·답변 구조 (15점)', desc: '스크립트 제외 순수 본문, 질문형 소제목, 표·목록·FAQ 구조' },
  { icon: LayoutGrid, title: '시맨틱 HTML (10점)', desc: 'H1~H3 제목 계층, 랜드마크 태그, 이미지 대체 텍스트' },
  { icon: FileSearch, title: '색인 인프라 (15점)', desc: 'noindex 차단 여부, sitemap.xml 유효성·URL 수·수정일, canonical 정합성' },
  { icon: ShieldCheck, title: '보안·E-E-A-T (10점)', desc: 'HTTPS, 보안 헤더 5종, 공개 연락처·소재지·약관·외부 채널' },
  { icon: Sparkles, title: 'Gemini 4 Neon 심층 해석', desc: '예상 AI 질문 5선, 추천 메타 문구, 30일 실행 로드맵 생성' },
];

function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  if (priority === 'P0') {
    return (
      <span className="inline-flex shrink-0 items-center rounded bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white">
        P0 긴급
      </span>
    );
  }
  if (priority === 'P1') {
    return (
      <span className="inline-flex shrink-0 items-center rounded bg-[#0F172A] px-2.5 py-0.5 text-xs font-bold text-[#E6D3A7]">
        P1 중요
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded bg-[#F3EFE6] px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-[#E2E0D8]">
      P2 권장
    </span>
  );
}

function getPersonaLinkMeta(persona: SuggestedPersona) {
  if (persona === 'hospital') {
    return {
      href: '/for/hospital',
      label: '병원·의원 전용 AEO·AI 가이드 보기',
      icon: Hospital,
    };
  }
  if (persona === 'construction') {
    return {
      href: '/for/construction',
      label: '건설·시공 전용 AEO·AI 가이드 보기',
      icon: HardHat,
    };
  }
  return {
    href: '/for/sme',
    label: '중소기업·전문서비스 AEO·AI 가이드 보기',
    icon: Building2,
  };
}

export default function DiagnosePage() {
  const [url, setUrl] = useState('');
  const [persona, setPersona] = useState<'' | SuggestedPersona>('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setLoadingStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const runDiagnosis = async (targetUrl: string, targetPersona: '' | SuggestedPersona) => {
    if (!targetUrl.trim()) return;
    setLoadingStep(0);
    setLoading(true);
    setAiLoading(false);
    setError(null);
    setResult(null);
    setCopiedSummary(false);

    const res = await diagnoseAction(targetUrl, targetPersona || null);
    if (res.success && res.data) {
      const initialResult = res.data;
      setResult(initialResult);
      setLoading(false);

      // 2단계: Gemini 4 Neon 심층 분석 비동기 호출 (1초 만에 실측 점수를 먼저 보여준 뒤 AI 리포트 보강)
      setAiLoading(true);
      try {
        const aiRes = await fetch('/api/diagnose/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            result: initialResult,
            bodyExcerpt: res.bodyExcerpt || '',
          }),
        });
        const aiJson = await aiRes.json();
        if (aiJson?.success && aiJson.data) {
          setResult((prev) => (prev ? { ...prev, aiInsight: aiJson.data } : prev));
        } else {
          setResult((prev) =>
            prev
              ? {
                  ...prev,
                  aiInsight: {
                    status: 'error',
                    model: 'gemini-4-neon',
                    thinkingLevel: 'low',
                    notice: aiJson?.error || 'AI 심층 분석을 불러오지 못해 기술·구조 실측 결과만 표시했습니다.',
                  },
                }
              : prev
          );
        }
      } catch {
        setResult((prev) =>
          prev
            ? {
                ...prev,
                aiInsight: {
                  status: 'error',
                  model: 'gemini-4-neon',
                  thinkingLevel: 'low',
                  notice: 'AI 심층 분석 연결 중 오류가 발생해 기술·구조 실측 결과만 표시했습니다.',
                },
              }
            : prev
        );
      } finally {
        setAiLoading(false);
      }
    } else {
      setError(res.error || '분석 중 오류가 발생했습니다.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initialUrl = new URLSearchParams(window.location.search).get('url')?.trim();
    if (initialUrl) {
      setUrl(initialUrl);
      void runDiagnosis(initialUrl, '');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runDiagnosis(url, persona);
  };

  const handleCopySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(generateMarkdownSummary(result));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const categories: CategoryScore[] = useMemo(() => {
    if (!result) return [];
    return [
      {
        key: 'meta',
        name: '메타·검색 기본',
        subtitle: 'title · description · OG · canonical',
        score: result.meta.score,
        maxScore: result.meta.maxScore,
        issues: result.meta.issues,
        passes: result.meta.passes,
      },
      {
        key: 'schema',
        name: '구조화 데이터 (Schema.org)',
        subtitle: 'JSON-LD · 엔티티 · FAQPage · sameAs',
        score: result.schema.score,
        maxScore: result.schema.maxScore,
        issues: result.schema.issues,
        passes: result.schema.passes,
      },
      {
        key: 'aiReadiness',
        name: 'AI 크롤러·접근성',
        subtitle: 'robots.txt · AI 봇 허용 · llms.txt · SSR',
        score: result.aiReadiness.score,
        maxScore: result.aiReadiness.maxScore,
        issues: result.aiReadiness.issues,
        passes: result.aiReadiness.passes,
      },
      {
        key: 'content',
        name: '콘텐츠·답변 구조',
        subtitle: '순수 본문 · 질문형 소제목 · 표 · FAQ',
        score: result.content.score,
        maxScore: result.content.maxScore,
        issues: result.content.issues,
        passes: result.content.passes,
      },
      {
        key: 'semantic',
        name: '시맨틱 HTML',
        subtitle: 'H1~H3 계층 · 랜드마크 · alt 텍스트',
        score: result.semantic.score,
        maxScore: result.semantic.maxScore,
        issues: result.semantic.issues,
        passes: result.semantic.passes,
      },
      {
        key: 'indexing',
        name: '색인 인프라',
        subtitle: 'noindex 검사 · sitemap.xml · 대표 주소',
        score: result.indexing.score,
        maxScore: result.indexing.maxScore,
        issues: result.indexing.issues,
        passes: result.indexing.passes,
      },
      {
        key: 'security',
        name: '보안·E-E-A-T 신뢰',
        subtitle: 'HTTPS · 보안 헤더 5종 · 연락처·소재지',
        score: result.security.score,
        maxScore: result.security.maxScore,
        issues: result.security.issues,
        passes: result.security.passes,
      },
    ];
  }, [result]);

  const effectivePersona = result?.selectedPersona ?? result?.suggestedPersona ?? null;
  const personaLinkMeta = effectivePersona ? getPersonaLinkMeta(effectivePersona) : null;

  const formattedAnalyzedAt = result
    ? new Date(result.analyzedAt).toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const prefillConsultationMessage = result
    ? `[무료 진단 결과 첨부]
도메인: ${result.displayDomain} (${result.finalUrl})
종합 점수: ${result.totalScore}점 / 100점 (등급 ${result.grade})
주요 보완 과제: ${result.prioritizedActions
        .slice(0, 3)
        .map((a) => `[${a.priority}] ${a.title}`)
        .join(', ')}

확인받고 싶은 핵심 검색어나 고민을 아래에 이어서 적어주세요:`
    : '';

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#0F172A]">
      {/* Hero */}
      <section className="no-print bg-editorial-grid border-b border-[#0F172A]/12 bg-[#FAF8F4] px-4 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant="secondary"
              className="h-7 rounded border border-[#0F172A]/15 bg-white px-3 text-xs font-semibold text-[#0F172A]"
            >
              무료 AEO·GEO 실측 진단 v2
            </Badge>
            <Badge
              variant="secondary"
              className="h-7 rounded bg-[#0F172A] px-3 text-xs font-semibold text-[#E6D3A7]"
            >
              Gemini 4 Neon 연결
            </Badge>
          </div>
          <h1 className="mb-4 font-serif text-3xl font-bold leading-tight text-[#0F172A] md:text-4xl">
            AI가 우리 회사를 제대로 읽고 있을까요?
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
            홈페이지 주소를 입력하면 원본 HTML, Schema.org, AI 크롤러 허용 여부, sitemap·llms.txt,
            보안·신뢰 7대 영역을 직접 확인하고 <strong className="font-semibold text-[#0F172A]">Gemini 4 Neon</strong>이
            맞춤 개선안과 바로 쓰는 코드를 만들어드립니다.
          </p>

          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="diagnose-url" className="sr-only">
                진단할 홈페이지 주소
              </label>
              <input
                id="diagnose-url"
                type="text"
                placeholder="https://example.com 또는 geo.silronomu.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="min-h-13 flex-1 rounded-md border border-[#0F172A]/25 bg-white px-5 py-3 text-base text-[#0F172A] shadow-xs focus:border-[#0F172A] focus:outline-none sm:text-base"
                disabled={loading}
              />
              <label htmlFor="diagnose-persona" className="sr-only">
                업종 선택
              </label>
              <select
                id="diagnose-persona"
                value={persona}
                onChange={(e) => setPersona(e.target.value as '' | SuggestedPersona)}
                disabled={loading}
                className="min-h-13 rounded-md border border-[#0F172A]/25 bg-white px-4 py-3 text-sm font-medium text-[#0F172A] shadow-xs focus:border-[#0F172A] focus:outline-none sm:w-48"
              >
                {PERSONA_OPTIONS.map((opt) => (
                  <option key={opt.value || 'auto'} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={loading || !url.trim()}
                className="btn btn-primary min-h-13 shrink-0 px-7 text-base disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              >
                {loading ? '실측 분석 중...' : '무료 진단 시작'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-slate-600">
              <span>바로 체험해보기:</span>
              {SAMPLE_SITES.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setUrl(sample.url);
                    runDiagnosis(sample.url, persona);
                  }}
                  className="inline-flex min-h-8 items-center rounded border border-[#0F172A]/15 bg-white px-3 font-mono text-xs font-medium text-slate-700 transition-colors hover:border-[#0F172A] hover:text-[#0F172A] disabled:opacity-50"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* Pre-diagnosis overview */}
      {!loading && !result && !error && (
        <section className="mx-auto max-w-5xl space-y-10 px-4 py-14 sm:px-6">
          <div>
            <p className="eyebrow justify-center mb-2.5">Audit Framework</p>
            <h2 className="mb-3 text-center font-serif text-2xl font-bold text-[#0F172A]">
              추측 없이 직접 확인하는 7대 실측 + AI 심층 해석
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-center text-sm leading-relaxed text-slate-600 sm:text-base">
              검색량이나 순위를 지어내지 않습니다. 공개 웹 서버에서 확인되는 기술·구조·크롤러 신호를
              그대로 측정하고, 확인되지 않는 영역은 미측정으로 구분해 안내합니다.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DIAGNOSTIC_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card key={pillar.title} className="rounded-lg border-[#E2E0D8] bg-white shadow-none">
                    <CardContent className="space-y-2.5 p-5">
                      <span className="flex size-10 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <h3 className="text-sm font-bold text-[#0F172A]">{pillar.title}</h3>
                      <p className="text-xs leading-relaxed text-slate-600">{pillar.desc}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="mx-auto max-w-xl px-4 py-16">
          <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-sm">
            <CardContent className="space-y-6 p-8 text-center">
              <div className="mx-auto h-11 w-11 animate-spin rounded-full border-3 border-[#E2E0D8] border-t-[#0F172A]" />
              <div>
                <p className="font-serif text-lg font-bold text-[#0F172A]">사이트를 실측 분석하고 있습니다</p>
                <p className="mt-1 text-sm text-slate-600">
                  HTML, robots.txt, sitemap.xml, llms.txt와 Gemini 4 Neon 심층 분석을 함께 진행합니다.
                </p>
              </div>
              <ul className="space-y-2.5 text-left text-sm">
                {LOADING_STEPS.map((stepText, idx) => {
                  const done = idx < loadingStep;
                  const active = idx === loadingStep;
                  return (
                    <li
                      key={stepText}
                      className={`flex items-center gap-2.5 rounded-md px-3.5 py-2.5 ${
                        active
                          ? 'border border-[#B5945B]/40 bg-[#FAF8F4] font-semibold text-[#0F172A]'
                          : done
                          ? 'bg-emerald-50/70 text-emerald-800'
                          : 'bg-slate-50 text-slate-500'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-700" />
                      ) : active ? (
                        <Clock className="size-4 shrink-0 animate-pulse text-[#8C6D36]" />
                      ) : (
                        <span className="size-4 shrink-0 rounded-full border border-slate-300" />
                      )}
                      <span>{stepText}</span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mx-auto max-w-2xl px-4 py-10">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center space-y-3">
              <p className="text-lg font-bold text-red-700">진단을 완료하지 못했습니다</p>
              <p className="text-sm leading-relaxed text-red-700">{error}</p>
              <div className="pt-2">
                <a
                  href="https://pf.kakao.com/_VNJxlb/chat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-kakao"
                >
                  <KakaoIcon /> 방화벽 차단 사이트 수동 점검 요청
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Results Dashboard */}
      {result && (
        <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-xl font-bold text-gray-900 sm:text-2xl">
                  {result.displayDomain}
                </h2>
                <a
                  href={result.finalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-print inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                >
                  사이트 열기 <ExternalLink className="size-3" />
                </a>
              </div>
              <p className="mt-1 text-xs text-gray-600">
                측정 시각: {formattedAnalyzedAt} (KST) · 응답 {result.responseTimeMs.toLocaleString()}ms · HTTP{' '}
                {result.security.httpStatus}
                {result.security.redirected && ` · 최종 주소: ${result.finalUrl}`}
              </p>
            </div>
            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-blue-500 hover:text-blue-700"
              >
                {copiedSummary ? (
                  <>
                    <Check className="size-4 text-emerald-600" /> 요약 복사됨
                  </>
                ) : (
                  <>
                    <Copy className="size-4" /> 요약 복사
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-blue-500 hover:text-blue-700"
              >
                <Printer className="size-4" /> 인쇄 / PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setError(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gray-100 px-4 text-sm font-semibold text-gray-800 hover:bg-gray-200"
              >
                <RotateCcw className="size-4" /> 다른 주소
              </button>
            </div>
          </div>

          {/* Score Overview + Radar */}
          <Card className="shadow-sm">
            <CardContent className="p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[220px_1fr_280px] lg:items-center">
                <ScoreCard score={result.totalScore} grade={result.grade} />

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-blue-700">종합 실측 진단 요약</p>
                    <p className="mt-1.5 text-base leading-relaxed text-gray-800">
                      {result.totalScore >= 80
                        ? 'AEO·GEO 기술 기반과 구조화 수준이 우수합니다. 실제 AI 답변 인용률 점검과 고부가 질문 콘텐츠 확장으로 격차를 벌릴 단계입니다.'
                        : result.totalScore >= 60
                        ? '기본 구조는 갖춰져 있으나 AI 검색 인용을 높일 핵심 신호(Schema·FAQ·크롤러 설정 등)에 보완 여지가 있습니다.'
                        : result.totalScore >= 40
                        ? 'AI 검색 최적화가 부분적으로만 적용되어 있습니다. 아래 P0·P1 우선 과제부터 정비하면 노출 기반이 크게 달라집니다.'
                        : 'AI 크롤러 접근성이나 구조화 데이터 등 기본 토대가 많이 부족합니다. 아래 긴급 과제와 맞춤 코드를 우선 적용하세요.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-600">AI·검색 크롤러 허용</p>
                      <p className="mt-0.5 text-base font-bold text-gray-900">
                        {result.aiReadiness.allowedBotCount} / {result.aiReadiness.crawlers.length}종
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-600">JSON-LD 엔티티</p>
                      <p className="mt-0.5 text-base font-bold text-gray-900">
                        {result.schema.totalCount}개
                        {result.schema.parseErrorCount > 0 && (
                          <span className="ml-1 text-xs text-red-600">
                            (오류 {result.schema.parseErrorCount})
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-600">sitemap.xml</p>
                      <p className="mt-0.5 text-base font-bold text-gray-900">
                        {result.indexing.sitemapFound
                          ? `${result.indexing.sitemapUrlCount.toLocaleString()}개 URL`
                          : '미발견'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-600">순수 본문 분량</p>
                      <p className="mt-0.5 text-base font-bold text-gray-900">
                        {result.content.wordCount.toLocaleString()}자
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-2">
                  <p className="pt-1 text-center text-xs font-semibold text-gray-600">
                    7대 영역 균형(%)
                  </p>
                  <DiagnoseRadar result={result} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Gemini 4 Neon AI Deep Analysis */}
          <DiagnoseAiPanel
            insight={result.aiInsight}
            loading={aiLoading}
            currentTitle={result.meta.title}
            currentDescription={result.meta.description}
          />

          {/* Prioritized Action Plan */}
          {result.prioritizedActions.length > 0 && (
            <section className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">우선순위 개선 액션 플랜</h3>
                <p className="mt-1 text-sm text-gray-600">
                  효과와 시급도를 기준으로 P0(긴급) → P1(중요) → P2(권장) 순으로 정리했습니다.
                </p>
              </div>
              <div className="space-y-3">
                {result.prioritizedActions.map((action, idx) => (
                  <Card key={idx} className="shadow-sm">
                    <CardContent className="p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <PriorityBadge priority={action.priority} />
                          <span className="text-xs font-semibold text-gray-500">
                            {action.category}
                          </span>
                          <h4 className="text-base font-bold text-gray-900">{action.title}</h4>
                        </div>
                        <Badge variant="outline" className="text-xs text-gray-600">
                          난이도: {action.difficulty}
                        </Badge>
                      </div>
                      <p className="text-sm leading-relaxed text-gray-700">{action.impact}</p>
                      <p className="rounded-lg bg-gray-50 px-3.5 py-2.5 text-sm leading-relaxed text-gray-800">
                        <strong className="font-semibold text-blue-700">실행 방법:</strong>{' '}
                        {action.howTo}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* 7-Pillar Detailed Breakdown */}
          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-900">7대 영역별 상세 점수 및 실측 근거</h3>
            <ScoreBreakdown categories={categories} />
          </section>

          {/* Evidence Board: AI Crawlers + Search Snippet & Signals */}
          <section className="grid gap-6 lg:grid-cols-2">
            {/* AI Crawler Access Table */}
            <Card className="shadow-sm">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bot className="size-5 text-blue-700" aria-hidden />
                    <h3 className="text-lg font-bold text-gray-900">AI·검색 크롤러 접근 실측</h3>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {result.aiReadiness.robotsFound ? 'robots.txt 확인됨' : 'robots.txt 없음'}
                  </Badge>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-xs text-gray-600">
                        <th className="py-2 pr-3 font-semibold">크롤러</th>
                        <th className="py-2 pr-3 font-semibold">대상 서비스</th>
                        <th className="py-2 text-right font-semibold">상태</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {result.aiReadiness.crawlers.map((c) => (
                        <tr key={c.bot}>
                          <td className="py-2.5 pr-3 font-mono text-xs font-semibold text-gray-900">
                            {c.bot}
                          </td>
                          <td className="py-2.5 pr-3 text-xs text-gray-600">{c.engine}</td>
                          <td className="py-2.5 text-right">
                            {c.status === 'blocked' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                                <XCircle className="size-3.5" /> 차단됨
                              </span>
                            ) : c.status === 'allowed' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 className="size-3.5" /> 허용
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                                기본 허용
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-gray-100 pt-3 text-xs">
                  <div className="rounded-lg bg-gray-50 p-3">
                    <p className="text-gray-500">llms.txt</p>
                    <p className="mt-0.5 font-semibold text-gray-900">
                      {result.aiReadiness.llmsTxtFound
                        ? `있음 (${result.aiReadiness.llmsTxtBytes.toLocaleString()}B)`
                        : '미설치'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <p className="text-gray-500">초기 HTML 판독(SSR)</p>
                    <p className="mt-0.5 font-semibold text-gray-900">
                      {result.aiReadiness.ssrReadable ? '정상 판독 가능' : '본문 부족 주의'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Search Snippet + Detected Schema + Security Headers */}
            <Card className="shadow-sm">
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-2">
                  <Globe className="size-5 text-blue-700" aria-hidden />
                  <h3 className="text-lg font-bold text-gray-900">검색 스니펫·구조·보안 실측</h3>
                </div>

                {/* Google Snippet Preview */}
                <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-1">
                  <p className="truncate text-xs text-gray-600">{result.finalUrl}</p>
                  <p className="line-clamp-1 text-base font-semibold text-blue-800">
                    {result.meta.title || '(title 태그 미설정)'}
                  </p>
                  <p className="line-clamp-2 text-xs leading-relaxed text-gray-600">
                    {result.meta.description ||
                      'meta description이 비어 있어 검색엔진이 본문 일부를 임의로 발췌해 표시합니다.'}
                  </p>
                </div>

                {/* Detected Schemas */}
                <div>
                  <p className="mb-2 text-xs font-semibold text-gray-600">
                    감지된 Schema.org 타입 ({result.schema.totalCount}개)
                  </p>
                  {result.schema.schemas.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {result.schema.schemas.map((s, idx) => (
                        <Badge
                          key={`${s.type}-${idx}`}
                          variant="secondary"
                          className="bg-blue-50 text-xs text-blue-800"
                        >
                          {s.type}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-red-700">감지된 JSON-LD 스키마가 없습니다.</p>
                  )}
                </div>

                {/* Security Headers */}
                <div>
                  <p className="mb-2 text-xs font-semibold text-gray-600">보안 응답 헤더 실측</p>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {[
                      { label: 'HTTPS', ok: result.security.isHttps },
                      { label: 'HSTS', ok: result.security.headers.hsts },
                      { label: 'CSP', ok: result.security.headers.csp },
                      { label: 'nosniff', ok: result.security.headers.xContentTypeOptions },
                      { label: '클릭재킹 방어', ok: result.security.headers.xFrameProtection },
                      { label: 'Referrer', ok: result.security.headers.referrerPolicy },
                    ].map((h) => (
                      <span
                        key={h.label}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${
                          h.ok
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {h.ok ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <XCircle className="size-3 text-gray-400" />
                        )}
                        {h.label}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Industry-Specific Guidance */}
          {result.industryAlert && personaLinkMeta && (
            <Card className="border-amber-200 bg-amber-50/40 shadow-sm">
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                      <personaLinkMeta.icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-amber-800">업종 특화 점검</p>
                      <h3 className="text-lg font-bold text-gray-900">
                        {result.industryAlert.label}
                      </h3>
                    </div>
                  </div>
                  <Link
                    href={personaLinkMeta.href}
                    className="no-print inline-flex min-h-10 items-center gap-1.5 rounded-full border border-amber-300 bg-white px-4 text-sm font-semibold text-amber-900 hover:bg-amber-100/60"
                  >
                    {personaLinkMeta.label} <ArrowRight className="size-4" />
                  </Link>
                </div>

                {result.industryAlert.flaggedTerms.length > 0 && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 space-y-1">
                    <p className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="size-4 shrink-0" />
                      의료광고법 검토가 필요한 표현 감지 ({result.industryAlert.flaggedTerms.length}건)
                    </p>
                    <p className="text-xs leading-relaxed">
                      본문에서 다음 표현이 감지되었습니다:{' '}
                      <strong>{result.industryAlert.flaggedTerms.join(', ')}</strong>. 의료법 제56조
                      기준에 따라 객관적 사실 표현으로 수정하는 것을 권장합니다.
                    </p>
                  </div>
                )}

                <ul className="space-y-2 text-sm text-gray-800">
                  {result.industryAlert.guidance.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-600" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Copyable Tailored Snippets */}
          <DiagnoseCodePanel result={result} />

          {/* Scope Transparency: Free Live Check vs Full Consulting */}
          <Card className="shadow-sm">
            <CardContent className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  무료 실측 범위와 정밀 컨설팅 측정 범위
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  SilroGEO는 측정하지 않은 수치를 추측해 채우지 않습니다. 아래 미측정 영역은 정밀
                  진단·컨설팅에서 실제 질의 표본으로 직접 확인합니다.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 text-sm">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                  <p className="font-bold text-emerald-800">이번 무료 진단에서 실측 완료</p>
                  <ul className="space-y-1.5 text-gray-700">
                    <li>• 원본 HTML 메타·OG·canonical·시맨틱·순수 본문 분량</li>
                    <li>• JSON-LD 구조화 데이터 파싱·엔티티·sameAs 검증</li>
                    <li>• robots.txt AI 크롤러 7종 허용·차단, sitemap.xml, llms.txt</li>
                    <li>• HTTPS·보안 헤더 5종·E-E-A-T 공개 신뢰 신호</li>
                    <li>• Gemini 4 Neon 기반 예상 질문·개선안·맞춤 코드</li>
                  </ul>
                </div>
                <div className="rounded-lg border border-[#0F172A]/15 bg-[#FAF8F4] p-4 space-y-2">
                  <p className="font-bold text-[#0F172A]">정밀 컨설팅에서 추가 실측 (현재 미측정)</p>
                  <ul className="space-y-1.5 text-slate-700">
                    <li>• ChatGPT · Perplexity · Gemini · AI Overview 실제 추천·인용률</li>
                    <li>• 네이버 AI 브리핑 · Google Search Console 실제 색인 수</li>
                    <li>• 동일 지역·업종 경쟁사 5~10곳과의 AI 답변 점유율 비교</li>
                    <li>• 전체 서브페이지·블로그·외부 채널 엔티티 정합성 교차 감사</li>
                    <li>• 월간 Before/After 재측정 및 카테고리 독점 운영</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Diagnosis-linked Consultation & CTA */}
          <section className="no-print grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <Card className="rounded-lg border-[#0F172A]/15 bg-white shadow-sm">
              <CardContent className="p-6 sm:p-8">
                <ConsultationForm
                  key={result.id || result.finalUrl}
                  source="diagnose-result"
                  diagnosisId={result.id}
                  defaultWebsiteUrl={result.finalUrl}
                  defaultMessage={prefillConsultationMessage}
                  title="이 진단 결과로 정밀 개선 방향 받아보기"
                  description="진단 결과가 함께 전달됩니다. 핵심 검색어 2~3개를 적어주시면 실제 AI 추천 여부와 우선순위를 살펴 이메일로 회신드립니다."
                  submitLabel="진단 결과 포함해 상담 요청하기"
                />
              </CardContent>
            </Card>

            <Card className="rounded-lg border-[#0F172A] bg-[#0F172A] text-[#FAF8F4] shadow-sm">
              <CardContent className="flex h-full flex-col justify-between space-y-6 p-6 sm:p-8">
                <div className="space-y-3">
                  <Badge className="rounded bg-[#B5945B] text-[#0F172A] hover:bg-[#B5945B]">
                    한동노무법인 박실로 노무사
                  </Badge>
                  <h3 className="font-serif text-2xl font-bold text-[#FAF8F4]">
                    직접 상담이 더 편하신가요?
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    무료 진단 점수와 URL을 말씀해주시면, 귀사 업종과 지역에서 지금 바로 손대야 할
                    3가지 개선 포인트를 먼저 짚어드립니다.
                  </p>
                  <ul className="space-y-2 pt-2 text-sm text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-[#E6D3A7]" />
                      병원·건설·중소기업 실무 맞춤 AEO·GEO 설계
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-[#E6D3A7]" />
                      전남광주통합특별시 중심 · 전국 비대면 대응
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-[#E6D3A7]" />
                      사내 업무 AI 자동화(AI경영진단) 연계 가능
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <a
                    href="https://pf.kakao.com/_VNJxlb/chat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-kakao w-full"
                  >
                    <KakaoIcon /> 카카오톡으로 바로 상담하기
                  </a>
                  <a href="tel:062-521-5678" className="btn btn-gold w-full">
                    <Phone className="size-4" aria-hidden /> 전화 상담 (062-521-5678)
                  </a>
                  <Link href="/aeo-geo" className="btn w-full border border-white/20 bg-white/5 text-[#FAF8F4] hover:bg-white/10">
                    AEO·GEO 최적화 패키지 보기
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      )}
    </div>
  );
}
