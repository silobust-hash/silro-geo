import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#0F172A]/12 bg-[#0F172A] px-4 pt-12 pb-28 text-slate-300 sm:px-6 sm:pb-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-8 border-b border-white/10 pb-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span
                className="relative flex size-8 items-center justify-center rounded-[4px] border border-[#B5945B]/55 bg-[#1E293B]"
                aria-hidden="true"
              >
                <span className="font-serif text-xs font-bold tracking-[0.06em] text-[#E6D3A7]">
                  SG
                </span>
              </span>
              <span className="font-serif text-base font-bold text-[#FAF8F4]">SilroGEO</span>
            </div>
            <p className="text-sm text-slate-300">
              한동노무법인 <span className="mx-1.5 text-[#B5945B]">|</span> 대표 공인노무사 박실로
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              전남광주통합특별시(옛 광주광역시) 북구 금재로 27, 3층 (유동, 한동빌딩)
              <span className="mx-2 text-white/20">·</span>
              <a href="tel:062-521-5678" className="tabular-nums text-slate-300 hover:text-[#E6D3A7]">
                062-521-5678
              </a>
              <span className="mx-2 text-white/20">·</span>
              <a href="mailto:5215678@naver.com" className="text-slate-300 hover:text-[#E6D3A7]">
                5215678@naver.com
              </a>
            </p>
          </div>

          <div className="space-y-3 text-xs sm:text-sm md:text-right">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 md:justify-end">
              <a href="https://silronomu.com" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-[#E6D3A7]">
                박실로 노무사 개인 홈페이지
              </a>
              <a href="https://xn--2q1bm94d.com" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-[#E6D3A7]">
                한동.com 공식 홈페이지
              </a>
              <a href="https://xn--2q1bm94d.com/members" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-[#E6D3A7]">
                박실로 구성원 소개
              </a>
              <a href="https://www.threads.com/@silrobag" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-[#E6D3A7]">
                @silrobag
              </a>
              <a href="https://silropanda.com/" className="inline-flex min-h-9 items-center text-slate-300 transition-colors hover:text-[#E6D3A7]">
                실로판다 전문서비스몰
              </a>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400 md:justify-end">
              <Link href="/privacy" className="inline-flex min-h-9 items-center hover:text-[#FAF8F4]">
                개인정보처리방침
              </Link>
              <Link href="/terms" className="inline-flex min-h-9 items-center hover:text-[#FAF8F4]">
                이용약관
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SilroGEO · 한동노무법인. All rights reserved.</p>
          <p className="text-slate-500">전국 기업 B2B AI 경영진단 · AEO/GEO 검색 최적화 자문</p>
        </div>
      </div>
    </footer>
  );
}
