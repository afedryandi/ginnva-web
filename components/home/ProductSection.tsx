'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { GINNVA_PRODUCTS } from '@/config/site';
import Reveal from '@/components/motion/Reveal';
import { PRODUCT_SPECS } from './productSpecs';

// Sorotan produk: tab di atas memilih lini produk, lalu satu panel menampilkan foto, penjelasan, dan tabel spesifikasi. Tab yang dulu melayang di
// dasar layar dan titik navigasi dibuang supaya tidak menutupi konten dan tidak ada dua kontrol untuk hal yang sama.
export default function ProductSection() {
  const [activeTab, setActiveTab] = useState(0);
  const prod = GINNVA_PRODUCTS[activeTab];
  const specs = PRODUCT_SPECS[prod.slug]?.detail ?? [];

  // Panah kiri/kanan memindahkan tab (pola tablist standar); Home dan End ke tab pertama dan terakhir.
  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const last = GINNVA_PRODUCTS.length - 1;
    const next = e.key === 'ArrowRight' ? (idx + 1) % (last + 1) : e.key === 'ArrowLeft' ? (idx + last) % (last + 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;

    if (next === null) return;

    e.preventDefault();
    setActiveTab(next);
    document.getElementById(`product-tab-${next}`)?.focus();
  };

  return (
    <section className="bg-white py-20 sm:py-28" id="product">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <Reveal className="mb-8 sm:mb-10">
          <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Kenali lebih dekat</h2>
          <p className="m-0 mt-3 text-base text-muted">Pilih produk untuk melihat penjelasan dan spesifikasinya.</p>
        </Reveal>

        <div role="tablist" aria-label="Pilih produk" className="mb-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:mb-10 [&::-webkit-scrollbar]:hidden">
          {GINNVA_PRODUCTS.map((p, idx) => {
            const active = activeTab === idx;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                id={`product-tab-${idx}`}
                aria-selected={active}
                aria-controls="product-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(idx)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                className={`h-11 shrink-0 cursor-pointer rounded-full border px-5 text-sm font-semibold [font:inherit] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-muted hover:border-ink/30 hover:text-ink'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div id="product-panel" role="tabpanel" aria-labelledby={`product-tab-${activeTab}`} className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-line bg-alt">
            <Image key={prod.id} src={prod.img} alt={`Contoh ${prod.name}`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            {prod.comingSoon ? (
              <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">Segera hadir</span>
            ) : null}
          </div>

          <div>
            <p className="m-0 text-sm font-semibold tabular-nums text-muted-2">
              {String(activeTab + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {String(GINNVA_PRODUCTS.length).padStart(2, '0')}
            </p>
            <h3 className="m-0 mt-3 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{prod.name}</h3>
            {/* Jenis produk ditulis kapital di data; di sini dibaca sebagai kalimat biasa. */}
            <p className="m-0 mt-1 text-base capitalize text-muted">{prod.sub.toLowerCase()}</p>
            <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-muted">{prod.long}</p>

            {specs.length > 0 ? (
              <dl className="m-0 mt-7 max-w-xl border-t border-line">
                {specs.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3 text-sm sm:grid-cols-[8rem_1fr]">
                    <dt className="text-muted">{label}</dt>
                    <dd className="m-0 font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <Link
                href={`/product/${prod.slug}`}
                className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
              >
                {prod.comingSoon ? 'Selengkapnya' : 'Lihat spesifikasi lengkap'}
                <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
              </Link>
              <Link
                href="/quote"
                className="inline-flex h-12 w-full items-center justify-center text-base font-semibold text-ink underline decoration-ink/30 decoration-1 underline-offset-8 transition-[text-decoration-color] hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:w-auto"
              >
                Minta penawaran
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
