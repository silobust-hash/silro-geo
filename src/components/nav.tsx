'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Phone } from 'lucide-react';

// 모든 채널의 상담 진입점은 한동노무법인 카카오톡 채널 하나로 모은다.
const KAKAO_CHAT_URL = 'https://pf.kakao.com/_VNJxlb/chat';

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const desktopLink = (href: string) =>
    `inline-flex min-h-10 items-center text-sm tracking-[-0.01em] transition-colors hover:text-[#0F172A] ${
      isCurrent(href)
        ? 'font-semibold text-[#0F172A] underline decoration-[#B5945B] decoration-2 underline-offset-[10px]'
        : 'font-medium text-slate-600'
    }`;
  const mobileLink = (href: string) =>
    `block py-3.5 text-base border-b border-[#E2E0D8]/70 ${
      isCurrent(href) ? 'font-semibold text-[#0F172A]' : 'font-medium text-slate-700'
    }`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#0F172A]/10 bg-[#FAF8F4]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex min-h-11 items-center gap-3">
          <span
            className="relative flex size-9 shrink-0 items-center justify-center rounded-[5px] bg-[#0F172A] text-[#FAF8F4] ring-1 ring-[#B5945B]/60 transition-colors group-hover:bg-[#1E293B]"
            aria-hidden="true"
          >
            <span className="pointer-events-none absolute inset-[3px] rounded-[2px] border border-[#B5945B]/45" />
            <span className="font-serif text-[13px] font-bold tracking-[0.06em] text-[#E6D3A7]">
              SG
            </span>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[17px] font-bold tracking-[-0.02em] text-[#0F172A]">
              SilroGEO
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-[0.14em] uppercase text-[#8C6D36]">
              Handong AI Advisory
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:gap-7 md:flex">
          <Link
            href="/ai-consulting"
            className={desktopLink('/ai-consulting')}
            aria-current={isCurrent('/ai-consulting') ? 'page' : undefined}
          >
            AI경영진단
          </Link>
          <Link
            href="/aeo-geo"
            className={desktopLink('/aeo-geo')}
            aria-current={isCurrent('/aeo-geo') ? 'page' : undefined}
          >
            AEO/GEO
          </Link>
          <Link
            href="/diagnose"
            className={desktopLink('/diagnose')}
            aria-current={isCurrent('/diagnose') ? 'page' : undefined}
          >
            무료 진단
          </Link>
          <a
            href="https://safety.silronomu.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center text-sm font-medium text-slate-600 transition-colors hover:text-[#0F172A]"
          >
            산업안전 지도 ↗
          </a>
          <span className="h-4 w-px bg-[#0F172A]/15" aria-hidden="true" />
          <a
            href="tel:062-521-5678"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium tabular-nums text-slate-700 transition-colors hover:text-[#0F172A]"
          >
            <Phone className="size-3.5 text-[#8C6D36]" aria-hidden="true" />
            <span>062-521-5678</span>
          </a>
          <a
            href={KAKAO_CHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center justify-center rounded-md bg-[#0F172A] px-4 text-sm font-semibold text-[#FAF8F4] ring-1 ring-[#B5945B]/40 transition-colors hover:bg-[#1E293B]"
          >
            상담 문의
          </a>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-md text-[#0F172A] hover:bg-[#0F172A]/5 md:hidden"
          aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={open}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-[#E2E0D8] bg-[#FAF8F4] px-5 pb-6 pt-2 shadow-lg md:hidden">
          <Link
            href="/ai-consulting"
            className={mobileLink('/ai-consulting')}
            aria-current={isCurrent('/ai-consulting') ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            AI경영진단
          </Link>
          <Link
            href="/aeo-geo"
            className={mobileLink('/aeo-geo')}
            aria-current={isCurrent('/aeo-geo') ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            AEO/GEO
          </Link>
          <Link
            href="/diagnose"
            className={mobileLink('/diagnose')}
            aria-current={isCurrent('/diagnose') ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            무료 진단
          </Link>
          <a
            href="https://safety.silronomu.com/"
            target="_blank"
            rel="noreferrer"
            className="block border-b border-[#E2E0D8]/70 py-3.5 text-base font-medium text-slate-700"
            onClick={() => setOpen(false)}
          >
            산업안전 지도 ↗
          </a>
          <a
            href="tel:062-521-5678"
            className="flex items-center justify-between py-3.5 text-base font-medium tabular-nums text-[#0F172A]"
          >
            <span>대표 전화 상담</span>
            <span className="text-sm text-[#8C6D36]">062-521-5678</span>
          </a>
          <a
            href={KAKAO_CHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary mt-2 w-full"
            onClick={() => setOpen(false)}
          >
            카카오톡 상담 연결
          </a>
        </div>
      )}
    </nav>
  );
}
