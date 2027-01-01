'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  FileSearch,
  FileText,
  LayoutGrid,
  ShieldCheck,
  Tag,
  XCircle,
} from 'lucide-react';

export type CategoryIconKey =
  | 'meta'
  | 'schema'
  | 'aiReadiness'
  | 'content'
  | 'semantic'
  | 'indexing'
  | 'security';

export interface CategoryScore {
  key: CategoryIconKey;
  name: string;
  subtitle: string;
  score: number;
  maxScore: number;
  issues: string[];
  passes: string[];
}

const ICONS: Record<CategoryIconKey, typeof Tag> = {
  meta: Tag,
  schema: Code2,
  aiReadiness: Bot,
  content: FileText,
  semantic: LayoutGrid,
  indexing: FileSearch,
  security: ShieldCheck,
};

export function ScoreBreakdown({ categories }: { categories: CategoryScore[] }) {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [allExpanded, setAllExpanded] = useState(false);

  const toggleKey = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAll = () => {
    const next = !allExpanded;
    setAllExpanded(next);
    const map: Record<string, boolean> = {};
    for (const c of categories) {
      map[c.key] = next;
    }
    setExpandedKeys(map);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-600">
          각 영역 카드를 눌러 실측 통과 항목과 보완이 필요한 항목을 확인하세요.
        </p>
        <button
          type="button"
          onClick={toggleAll}
          className="no-print inline-flex min-h-10 items-center gap-1 rounded-md border border-[#0F172A]/20 bg-white px-4 text-sm font-medium text-[#0F172A] hover:border-[#0F172A] hover:bg-[#FAF8F4]"
        >
          {allExpanded ? '상세 모두 접기' : '상세 모두 펼치기'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((cat) => {
          const pct = Math.round((cat.score / cat.maxScore) * 100);
          const color =
            pct >= 75 ? 'text-emerald-700' : pct >= 45 ? 'text-[#8C6D36]' : 'text-red-700';
          const Icon = ICONS[cat.key];
          const isOpen = Boolean(expandedKeys[cat.key]);

          return (
            <Card key={cat.key} className="rounded-lg border-[#E2E0D8] bg-white shadow-none transition-colors hover:border-[#0F172A]/35">
              <CardContent className="p-5">
                <button
                  type="button"
                  onClick={() => toggleKey(cat.key)}
                  aria-expanded={isOpen}
                  className="w-full text-left"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-[#E6D3A7]">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-base font-bold text-[#0F172A]">{cat.name}</p>
                        <p className="text-xs text-slate-600">{cat.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                      <span className={`text-lg font-bold ${color}`}>
                        {cat.score}/{cat.maxScore}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="no-print size-4 text-slate-500" aria-hidden />
                      ) : (
                        <ChevronDown className="no-print size-4 text-slate-500" aria-hidden />
                      )}
                    </div>
                  </div>
                  <Progress value={pct} className="mb-2.5 h-2" />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-emerald-700">통과 {cat.passes.length}건</span>
                    {cat.issues.length > 0 ? (
                      <span className="font-medium text-red-700">보완 필요 {cat.issues.length}건</span>
                    ) : (
                      <span className="font-medium text-[#8C6D36]">발견된 결함 없음</span>
                    )}
                  </div>
                </button>

                {(isOpen || allExpanded) && (
                  <div className="mt-4 space-y-3 border-t border-gray-100 pt-4 text-sm">
                    {cat.issues.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-red-700">보완 필요</p>
                        <ul className="space-y-1.5">
                          {cat.issues.map((issue, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-gray-700 leading-relaxed">
                              <XCircle className="mt-0.5 size-4 shrink-0 text-red-500" aria-hidden />
                              <span>{issue}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {cat.passes.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-emerald-700">확인됨</p>
                        <ul className="space-y-1.5">
                          {cat.passes.map((pass, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-gray-700 leading-relaxed">
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                              <span>{pass}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
