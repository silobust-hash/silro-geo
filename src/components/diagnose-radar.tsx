'use client';

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { DiagnosisResult } from '@/lib/types';

export function DiagnoseRadar({ result }: { result: DiagnosisResult }) {
  const data = [
    {
      subject: '메타 기본',
      pct: Math.round((result.meta.score / result.meta.maxScore) * 100),
    },
    {
      subject: 'Schema',
      pct: Math.round((result.schema.score / result.schema.maxScore) * 100),
    },
    {
      subject: 'AI 크롤러',
      pct: Math.round((result.aiReadiness.score / result.aiReadiness.maxScore) * 100),
    },
    {
      subject: '답변 구조',
      pct: Math.round((result.content.score / result.content.maxScore) * 100),
    },
    {
      subject: '시맨틱',
      pct: Math.round((result.semantic.score / result.semantic.maxScore) * 100),
    },
    {
      subject: '색인 기반',
      pct: Math.round((result.indexing.score / result.indexing.maxScore) * 100),
    },
    {
      subject: '보안·신뢰',
      pct: Math.round((result.security.score / result.security.maxScore) * 100),
    },
  ];

  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#6b7280', fontSize: 10 }}
            tickCount={5}
          />
          <Radar
            name="달성률(%)"
            dataKey="pct"
            stroke="#2563eb"
            fill="#3b82f6"
            fillOpacity={0.22}
            strokeWidth={2}
          />
          <Tooltip
            formatter={(value) => [`${value}%`, '영역 달성률']}
            contentStyle={{
              borderRadius: '0.75rem',
              borderColor: '#e5e7eb',
              fontSize: '0.875rem',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
