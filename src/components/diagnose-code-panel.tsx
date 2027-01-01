'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  generateJsonLdSnippet,
  generateLlmsTxtSnippet,
  generateRobotsTxtSnippet,
} from '@/lib/snippet-generator';
import type { DiagnosisResult } from '@/lib/types';
import { Check, Code2, Copy } from 'lucide-react';

type TabKey = 'jsonld' | 'robots' | 'llms';

export function DiagnoseCodePanel({ result }: { result: DiagnosisResult }) {
  const [tab, setTab] = useState<TabKey>('jsonld');
  const [copied, setCopied] = useState(false);

  const snippets: Record<TabKey, { label: string; desc: string; code: string }> = {
    jsonld: {
      label: 'JSON-LD 스키마',
      desc: '홈페이지 <head> 영역에 붙여 넣고 상호명·연락처·공식 채널 주소를 실제 정보로 맞춰주세요.',
      code: generateJsonLdSnippet(result),
    },
    robots: {
      label: 'robots.txt',
      desc: '사이트 루트(/robots.txt)에 배치하면 검색엔진과 주요 AI 크롤러 접근 기준이 명확해집니다.',
      code: generateRobotsTxtSnippet(result),
    },
    llms: {
      label: 'llms.txt 초안',
      desc: '사이트 루트(/llms.txt)에 두면 AI 에이전트가 핵심 페이지와 공식 소개를 빠르게 파악합니다.',
      code: generateLlmsTxtSnippet(result),
    },
  };

  const active = snippets[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <Card className="rounded-lg border-[#0F172A]/12 bg-white shadow-none">
      <CardContent className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
              <Code2 className="size-4" aria-hidden />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#0F172A]">바로 적용할 맞춤 개선 코드</h3>
              <p className="text-xs text-slate-600">
                진단된 도메인({result.displayDomain})과 업종에 맞춰 생성한 시작 템플릿입니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="no-print inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[#0F172A] px-4 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#1E293B]"
          >
            {copied ? (
              <>
                <Check className="size-4 text-[#E6D3A7]" /> 복사 완료
              </>
            ) : (
              <>
                <Copy className="size-4 text-[#E6D3A7]" /> 코드 복사
              </>
            )}
          </button>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          {(Object.keys(snippets) as TabKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setCopied(false);
              }}
              className={`min-h-10 rounded-md px-4 text-sm font-semibold transition-colors ${
                tab === key
                  ? 'bg-[#0F172A] text-[#FAF8F4]'
                  : 'border border-[#0F172A]/20 bg-white text-slate-700 hover:border-[#0F172A] hover:text-[#0F172A]'
              }`}
            >
              {snippets[key].label}
            </button>
          ))}
        </div>

        <p className="text-sm text-gray-600">{active.desc}</p>

        <pre className="max-h-96 overflow-x-auto rounded-xl bg-gray-950 p-4 font-mono text-xs leading-relaxed text-gray-100">
          <code>{active.code}</code>
        </pre>
      </CardContent>
    </Card>
  );
}
