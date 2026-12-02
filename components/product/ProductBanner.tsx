import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/motion/Reveal';
import { GINNVA_PRODUCTS } from '@/config/site';

interface BannerProps {
  currentId: string;
  title: string;
  enTitle: string;
  bgUrl: string;
}

// Banner halaman produk, disusul bilah pilihan produk. Foto latar dikirim lewat bgUrl (/public/image/product/*.webp); ganti berkasnya bila ada
// foto yang lebih baru.
export default function ProductBanner({ currentId, title, enTitle, bgUrl }: BannerProps) {
  return (
    <>
      <section className="relative isolate flex min-h-[40svh] items-end overflow-hidden bg-neutral-950 text-white sm:min-h-[46svh]">
        <Image src={bgUrl} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/40 to-black/50" />

        <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:px-10">
          <Reveal>
            <h1 className="m-0 text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{title}</h1>
            <p className="m-0 mt-4 text-base text-white/80 sm:text-lg">{enTitle}</p>
          </Reveal>
        </div>
      </section>

      {/* Pilihan produk: data dari GINNVA_PRODUCTS supaya otomatis sama di semua halaman produk. Di layar sempit bilah ini bisa digeser ke samping. */}
      <nav aria-label="Pilih produk" className="border-b border-line bg-white">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ul className="m-0 flex list-none gap-7 overflow-x-auto p-0 [scrollbar-width:none] sm:gap-10 [&::-webkit-scrollbar]:hidden">
            {GINNVA_PRODUCTS.map((p) => {
              const active = currentId === p.id;
              return (
                <li key={p.id} className="m-0 shrink-0">
                  <Link
                    href={`/product/${p.slug}`}
                    aria-current={active ? 'page' : undefined}
                    className={`relative inline-flex h-14 items-center gap-2 whitespace-nowrap text-base no-underline transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                      active ? 'font-semibold text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {p.name}
                    {p.comingSoon ? <span className="text-xs text-muted-2">Segera hadir</span> : null}
                    {active ? <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
