'use server';

import { headers } from 'next/headers';
import { analyzeUrlWithExcerpt, validateExternalUrl } from '@/lib/analyzer';
import { generateGeminiInsight } from '@/lib/gemini-advisor';
import { sendLeadEmail } from '@/lib/lead-email';
import { supabaseAdmin } from '@/lib/supabase';
import type { DiagnosisResult, SuggestedPersona } from '@/lib/types';

export async function diagnoseAction(
  url: string,
  selectedPersona?: SuggestedPersona | null
): Promise<{ success: boolean; data?: DiagnosisResult; error?: string }> {
  try {
    const validated = validateExternalUrl(url);
    if (!validated.ok) {
      return { success: false, error: validated.error };
    }

    const h = await headers();
    const ip =
      h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      h.get('x-real-ip') ||
      null;
    const userAgent = h.get('user-agent') || null;

    const { result, bodyExcerpt } = await analyzeUrlWithExcerpt(
      validated.url.toString(),
      selectedPersona ?? null
    );

    // Gemini 4 Neon (gemini-4-neon) 심층 진단 연동 (키 미설정/오류 시에도 실측 진단 정상 반환)
    result.aiInsight = await generateGeminiInsight(result, bodyExcerpt, ip);

    // 결과 저장 (실패해도 사용자에게는 실측 결과 반환)
    try {
      const { data: row, error } = await supabaseAdmin
        .from('diagnoses')
        .insert({
          url: result.finalUrl,
          domain: result.domain,
          total_score: result.totalScore,
          grade: result.grade,
          score_breakdown: result.scoreBreakdown,
          full_result: result,
          ip,
          user_agent: userAgent,
        })
        .select('id')
        .single();

      if (!error && row) {
        result.id = row.id;
      } else if (error) {
        console.error('[diagnose] insert failed:', error.message);
      }
    } catch (e) {
      console.error('[diagnose] save error:', e);
    }

    return { success: true, data: result };
  } catch (e) {
    const message = e instanceof Error ? e.message : '알 수 없는 오류';
    if (message.toLowerCase().includes('abort')) {
      return {
        success: false,
        error: '사이트 응답 시간이 초과되었습니다(10초). 주소가 맞는지 또는 방화벽이 접속을 지연시키는지 확인해주세요.',
      };
    }
    if (message.includes('ENOTFOUND') || message.includes('fetch failed')) {
      return {
        success: false,
        error: '도메인에 접속할 수 없습니다. 오타나 SSL 인증서 오류 여부를 확인해주세요.',
      };
    }
    if (message.includes('HTTP 403') || message.includes('HTTP 401')) {
      return {
        success: false,
        error: '대상 사이트의 보안 방화벽(WAF)이 자동 분석 접속을 차단했습니다(HTTP 403). 아래 상담으로 주소를 남겨주시면 직접 점검해드립니다.',
      };
    }
    return { success: false, error: `분석 중 오류가 발생했습니다: ${message}` };
  }
}

export async function submitLeadAction(input: {
  diagnosisId?: string;
  name: string;
  contact: string;
  company?: string;
  message?: string;
  source?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    if (!input.name?.trim() || !input.contact?.trim()) {
      return { success: false, error: '성함과 연락처를 입력해주세요.' };
    }

    const lead = {
      diagnosisId: input.diagnosisId || undefined,
      name: input.name.trim(),
      contact: input.contact.trim(),
      company: input.company?.trim() || undefined,
      message: input.message?.trim() || undefined,
      source: input.source?.trim() || 'diagnose',
    };

    const { error: saveError } = await supabaseAdmin.from('leads').insert({
      diagnosis_id: lead.diagnosisId || null,
      name: lead.name,
      contact: lead.contact,
      company: lead.company || null,
      message: lead.message || null,
      source: lead.source,
    });

    if (saveError) {
      console.error('[lead] insert failed:', saveError.message, saveError);
    }

    try {
      await sendLeadEmail(lead);
    } catch (error) {
      console.error('[lead] email failed:', error);
      return { success: false, error: '이메일 발송에 실패했습니다. 잠시 후 다시 시도해주세요.' };
    }

    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : '알 수 없는 오류';
    return { success: false, error: message };
  }
}
