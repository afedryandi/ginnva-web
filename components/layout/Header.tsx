// components/layout/Header.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu } from 'lucide-react';
import { NAV_ITEMS } from '@/config/site';
import MobileDrawer from './MobileDrawer';

// Navbar: transparan di atas hero gelap (beranda dan /brand), lalu putih dengan garis tipis 1px setelah halaman digulir; halaman lain langsung putih.
// Tanpa bayangan dan tanpa efek kaca. Menu bercabang terbuka lewat hover maupun fokus keyboard. Kelas lama (.header, .nav, .brand, dst.) tidak
// dipakai lagi; semuanya Tailwind dengan token warna proyek (accent, ink, line).
export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  // Menu ponsel "terbuka di halaman X": begitu alamat berubah (tautan, tombol kembali) menu otomatis dianggap tertutup tanpa efek tambahan.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const pathname = usePathname();
  const isDrawerOpen = drawerPath === pathname;
  const setIsDrawerOpen = (open: boolean) => setDrawerPath(open ? pathname : null);

  const hasDarkHero = pathname === '/' || pathname === '/brand';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);


  const transparent = hasDarkHero && !isScrolled;

  return (
    <>
      <header
        id="site-header"
        className={`fixed inset-x-0 top-0 z-100 border-b transition-colors duration-300 ${
          transparent ? 'border-transparent bg-transparent text-white' : 'border-line bg-white text-ink'
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-4 whitespace-nowrap px-5 sm:px-8 lg:h-[72px] lg:gap-6 lg:px-10">
          <Link
            href="/"
            aria-label="Ginnva Shield Indonesia, ke beranda"
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <Image
              src={transparent ? '/image/ginnva-logo-white.webp' : '/image/ginnva-logo-red.webp'}
              alt=""
              width={140}
              height={40}
              priority
              className="h-8 w-auto lg:h-9"
            />
          </Link>

          <nav aria-label="Menu utama" className="hidden lg:block">
            <ul className="m-0 flex list-none items-center p-0 xl:gap-1">
              {NAV_ITEMS.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname === item.href || (item.sub?.some((s) => s.href === pathname) ?? false);
                const linkClass = `relative inline-flex h-11 items-center gap-1 px-3 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                  transparent ? 'text-white/85 hover:text-white' : 'text-muted hover:text-ink'
                } ${active ? (transparent ? '!text-white' : '!text-ink') : ''}`;

                return (
                  <li key={item.label} className="group relative m-0">
                    {item.comingSoon ? (
                      <span className={`inline-flex h-11 cursor-default items-center gap-2 px-3 text-[15px] font-medium ${transparent ? 'text-white/60' : 'text-muted-2'}`}>
                        {item.label}
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold leading-none text-white">Segera</span>
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        target={item.blank ? '_blank' : undefined}
                        rel={item.blank ? 'noopener noreferrer' : undefined}
                        aria-current={active ? 'page' : undefined}
                        className={linkClass}
                      >
                        {item.label}
                        {item.sub ? (
                          <ChevronDown
                            className="size-4 transition-transform duration-200 group-focus-within:rotate-180 group-hover:rotate-180"
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        ) : null}
                        {/* Garis aktif 2px di bawah tautan; warna aksen dipakai hanya di sini dan di tombol. */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-accent transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}
                        />
                      </Link>
                    )}

                    {item.sub ? (
                      <div className="invisible absolute left-0 top-full z-10 pt-2 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                        <ul className="m-0 min-w-60 list-none rounded-xl border border-line bg-white p-2 text-ink">
                          {item.sub.map((sub) => (
                            <li key={sub.label} className="m-0">
                              <Link
                                href={sub.href}
                                aria-current={pathname === sub.href ? 'page' : undefined}
                                className={`block rounded-lg px-3 py-2.5 text-[15px] transition-colors hover:bg-alt focus-visible:bg-alt focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                                  pathname === sub.href ? 'font-semibold text-ink' : 'text-muted hover:text-ink'
                                }`}
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/quote"
              className="hidden h-11 items-center rounded-full bg-accent px-6 text-[15px] font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:inline-flex"
            >
              Minta penawaran
            </Link>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Buka menu"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-menu"
              className="-mr-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-inherit focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
            >
              <Menu className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
}
