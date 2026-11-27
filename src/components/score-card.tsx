import type { Grade } from '@/lib/types';

const gradeStyles: Record<
  Grade,
  { bg: string; text: string; ring: string; border: string; label: string }
> = {
  A: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'stroke-emerald-600',
    border: 'border-emerald-200',
    label: '우수',
  },
  B: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    ring: 'stroke-blue-600',
    border: 'border-blue-200',
    label: '양호',
  },
  C: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    ring: 'stroke-amber-500',
    border: 'border-amber-200',
    label: '보통',
  },
  D: {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    ring: 'stroke-orange-500',
    border: 'border-orange-200',
    label: '미흡',
  },
  F: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    ring: 'stroke-red-600',
    border: 'border-red-200',
    label: '개선 시급',
  },
};

export function ScoreCard({ score, grade }: { score: number; grade: Grade }) {
  const colors = gradeStyles[grade];
  const clamped = Math.max(0, Math.min(100, score));
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border p-6 sm:p-7 ${colors.bg} ${colors.border}`}
    >
      <div className="relative h-36 w-36">
        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="9" />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            className={colors.ring}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.9s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold tracking-tight ${colors.text}`}>{clamped}</span>
          <span className="text-xs font-medium text-gray-600">/ 100점</span>
        </div>
      </div>
      <div
        className={`mt-4 inline-flex items-center gap-1.5 rounded-full border bg-white px-4 py-1 text-sm font-bold ${colors.text} ${colors.border}`}
      >
        <span>등급 {grade}</span>
        <span className="text-xs font-medium opacity-80">· {colors.label}</span>
      </div>
    </div>
  );
}
