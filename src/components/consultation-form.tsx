'use client';

import { useState } from 'react';
import { submitLeadAction } from '@/app/diagnose/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type ConsultationFormProps = {
  source?: string;
  title?: string;
  description?: string;
  submitLabel?: string;
  diagnosisId?: string;
  defaultWebsiteUrl?: string;
  defaultMessage?: string;
};

export function ConsultationForm({
  source = 'homepage',
  title = '기업 맞춤 상담 문의',
  description = '남겨주신 내용을 바탕으로 현재 도메인·업무 상태와 우선 개선 방향을 정리해 회신드립니다.',
  submitLabel = '상담 요청 보내기',
  diagnosisId,
  defaultWebsiteUrl = '',
  defaultMessage = '',
}: ConsultationFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(defaultWebsiteUrl);
  const [message, setMessage] = useState(defaultMessage);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('성함, 이메일, 상담 내용을 입력해주세요.');
      return;
    }

    if (!agreed) {
      setError('개인정보 수집·이용에 동의해주세요.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const fullMessage = [
      websiteUrl.trim() ? `홈페이지 주소: ${websiteUrl.trim()}` : '',
      message.trim(),
    ].filter(Boolean).join('\n\n');

    const result = await submitLeadAction({
      diagnosisId,
      name,
      contact: email,
      company,
      message: fullMessage,
      source,
    });

    setSubmitting(false);

    if (result.success) {
      setDone(true);
      setName('');
      setEmail('');
      setCompany('');
      setWebsiteUrl('');
      setMessage('');
      setAgreed(false);
    } else {
      setError(result.error || '전송 중 오류가 발생했습니다.');
    }
  };

  if (done) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-6 text-center">
        <p className="mb-2 font-serif text-lg font-bold text-emerald-900">상담 요청이 접수되었습니다.</p>
        <p className="text-sm leading-relaxed text-emerald-800">
          남겨주신 내용을 검토한 뒤 실측 진단 의견과 실행 우선순위를 이메일로 회신드리겠습니다.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="border-b border-[#E2E0D8] pb-4">
        <h3 className="font-serif text-xl font-bold text-[#0F172A]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="lead-name" className="text-xs font-semibold text-slate-700">
            성함 · 직책
          </Label>
          <Input
            id="lead-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="성함을 입력해주세요"
            className="h-11 rounded-md border-[#0F172A]/20 bg-[#FAF8F4]/50 focus:border-[#0F172A] focus:bg-white"
            disabled={submitting}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead-email" className="text-xs font-semibold text-slate-700">
            회신 받을 이메일
          </Label>
          <Input
            id="lead-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="email@company.co.kr"
            className="h-11 rounded-md border-[#0F172A]/20 bg-[#FAF8F4]/50 focus:border-[#0F172A] focus:bg-white"
            disabled={submitting}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="lead-company" className="text-xs font-semibold text-slate-700">
            기업·기관명
          </Label>
          <Input
            id="lead-company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="병원·기업 또는 브랜드명"
            className="h-11 rounded-md border-[#0F172A]/20 bg-[#FAF8F4]/50 focus:border-[#0F172A] focus:bg-white"
            disabled={submitting}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead-url" className="text-xs font-semibold text-slate-700">
            홈페이지 주소
          </Label>
          <Input
            id="lead-url"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            placeholder="https://example.com"
            className="h-11 rounded-md border-[#0F172A]/20 bg-[#FAF8F4]/50 focus:border-[#0F172A] focus:bg-white"
            disabled={submitting}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="lead-message" className="text-xs font-semibold text-slate-700">
          상담 및 진단 요청 내용
        </Label>
        <Textarea
          id="lead-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="검토가 필요한 핵심 검색어, AI 검색 노출 고민, 또는 내부 업무 자동화 대상(노무·급여·문서 등)을 적어주세요."
          rows={5}
          className="min-h-32 rounded-md border-[#0F172A]/20 bg-[#FAF8F4]/50 focus:border-[#0F172A] focus:bg-white"
          disabled={submitting}
        />
      </div>

      <label className="flex items-start gap-3 text-left text-xs leading-relaxed text-slate-600 sm:text-sm">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[#0F172A]"
          disabled={submitting}
        />
        <span>
          상담 회신을 위한 개인정보 수집·이용에 동의합니다. 자세한 내용은{' '}
          <a href="/privacy" target="_blank" className="font-medium text-[#0F172A] underline decoration-[#B5945B] underline-offset-2">
            개인정보처리방침
          </a>
          에서 확인하실 수 있습니다.
        </span>
      </label>

      {error && <p className="text-sm font-medium text-red-700">{error}</p>}

      <Button
        type="submit"
        className="h-12 w-full rounded-md bg-[#0F172A] text-[15px] font-semibold text-[#FAF8F4] hover:bg-[#1E293B]"
        disabled={submitting}
      >
        {submitting ? '전송 중...' : submitLabel}
      </Button>
    </form>
  );
}
