// components/layout/MobileDrawer.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, X } from 'lucide-react';
import { NAV_ITEMS } from '@/config/site';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// api.whatsapp.com (bukan wa.me, audit 2026-09-30) -- lihat catatan di ChatWidget.tsx.
const WA_URL = `https://api.whatsapp.com/send?phone=628118681678&text=${encodeURIComponent('Halo, saya ingin bertanya tentang produk Ginnva.')}`;

// Menu layar penuh untuk ponsel dan tablet. Menu bercabang berupa akordeon (satu terbuka sekali waktu); tombol Esc dan pindah halaman menutupnya;
// gulir halaman di belakangnya dikunci selama terbuka (termasuk gulir halus Lenis).
export default function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed inset-0 z-110 flex flex-col bg-white text-ink transition-opacity duration-200 lg:hidden ${isOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5 sm:px-8">
        <Link href="/" onClick={onClose} aria-label="Ginnva Shield Indonesia, ke beranda" className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <Image src="/image/ginnva-logo-red.webp" alt="" width={120} height={36} className="h-8 w-auto" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="-mr-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X className="size-6" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Menu utama" className="flex-1 overflow-y-auto px-5 py-2 sm:px-8">
        <ul className="m-0 list-none p-0">
          {NAV_ITEMS.map((item) => {
            const expanded = openGroup === item.label;
            const active = item.href === '/' ? pathname === '/' : pathname === item.href || (item.sub?.some((s) => s.href === pathname) ?? false);
            const rowClass = `flex min-h-14 flex-1 items-center text-lg font-semibold ${active ? 'text-accent' : 'text-ink'}`;

            return (
              <li key={item.label} className="m-0 border-b border-line">
                <div className="flex items-center">
                  {item.comingSoon ? (
                    <span className="flex min-h-14 flex-1 items-center gap-2 text-lg font-semibold text-muted-2">
                      {item.label}
                      <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold leading-none text-white">Segera</span>
                    </span>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      target={item.blank ? '_blank' : undefined}
                      rel={item.blank ? 'noopener noreferrer' : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={`${rowClass} focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent`}
                    >
                      {item.label}
                    </Link>
                  )}
                  {item.sub ? (
                    <button
                      type="button"
                      onClick={() => setOpenGroup(expanded ? null : item.label)}
                      aria-expanded={expanded}
                      aria-controls={`mm-sub-${item.label}`}
                      aria-label={`Submenu ${item.label}`}
                      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <ChevronDown className={`size-5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} strokeWidth={1.8} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                {item.sub && expanded ? (
                  <ul id={`mm-sub-${item.label}`} className="m-0 mb-3 flex list-none flex-col p-0">
                    {item.sub.map((sub) => (
                      <li key={sub.label} className="m-0">
                        <Link
                          href={sub.href}
                          onClick={onClose}
                          aria-current={pathname === sub.href ? 'page' : undefined}
                          className={`flex min-h-12 items-center border-l border-line pl-4 text-base focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                            pathname === sub.href ? 'font-semibold text-ink' : 'text-muted'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex shrink-0 flex-col gap-3 border-t border-line px-5 py-5 sm:flex-row sm:px-8">
        <Link
          href="/quote"
          onClick={onClose}
          className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Minta penawaran
        </Link>
        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-ink/25 px-6 text-base font-semibold text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Image src="/image/contact/whatsapp.png" alt="" width={20} height={20} className="size-5" />
          0811 8681 678
        </a>
      </div>
    </div>
  );
}
