import { NextResponse } from 'next/server';
import { generateGeminiInsight } from '@/lib/gemini-advisor';
import type { DiagnosisResult } from '@/lib/types';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      result?: DiagnosisResult;
      bodyExcerpt?: string;
    };

    if (!body?.result || !body.result.finalUrl) {
      return NextResponse.json(
        { success: false, error: '진단 결과 데이터가 필요합니다.' },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      null;

    const insight = await generateGeminiInsight(
      body.result,
      typeof body.bodyExcerpt === 'string' ? body.bodyExcerpt : '',
      ip
    );

    return NextResponse.json({ success: true, data: insight });
  } catch (err) {
    console.error('[api/diagnose/ai] error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'AI 심층 분석 요청 처리 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}
