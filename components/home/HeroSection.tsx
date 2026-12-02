'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowDownRight } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

// Video di-host di server API sendiri (public/video/ di project ginnva-api),
// BUKAN di Cloudflare R2 (r2.dev) — domain r2.dev sering diblokir ISP
// Indonesia karena reputasi domain publik bersama. api.ginnva.id sudah
// terbukti stabil untuk seluruh trafik API, jadi dipakai juga untuk ini.
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id';

// Tiga spesifikasi di bawah ajakan. Semuanya tertulis resmi di deskripsi produk (config/site.ts): garansi 10 tahun (PPF dan kaca film Bi-silver),
// blokir UV hingga 99%, dan PPF self-healing. Ubah di sini bila spesifikasi berubah; jangan menambah angka yang belum tercatat di katalog.
const SPECS = [
  { value: '10 tahun', label: 'Garansi resmi' },
  { value: 'Hingga 99%', label: 'Sinar UV terblokir' },
  { value: 'Self-healing', label: 'Lapisan PPF' },
];

export default function HeroSection() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    // Lenis (bila aktif, hanya di perangkat dengan mouse) memegang gulir halaman; tanpa itu pakai gulir bawaan browser.
    const lenis = (window as Window & { __lenis?: { scrollTo: (target: HTMLElement) => void } }).__lenis;
    if (lenis) lenis.scrollTo(element);
    else element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative isolate flex min-h-svh items-end overflow-hidden bg-neutral-950 text-white" id="hero">
      {/* Video tetap diputar penuh (otomatis, tanpa suara, berulang). Di ponsel dipakai berkas yang lebih ringan; bila berkas itu tidak ada di server,
          browser otomatis memakai sumber berikutnya. */}
      <video autoPlay muted loop playsInline aria-hidden="true" poster="/image/hero-banner.webp" className="absolute inset-0 -z-20 size-full object-cover">
        <source src={`${API_BASE}/video/ginnva-hero-mobile.mp4`} type="video/mp4" media="(max-width: 640px)" />
        <source src={`${API_BASE}/video/ginnva-hero.mp4`} type="video/mp4" />
        {/* Fallback: browser yang tidak support video akan tampil poster image */}
      </video>
      {/* Satu gradasi saja: gelap di bawah untuk teks, sedikit gelap di atas untuk menu yang transparan. Bagian tengah dibiarkan terang supaya kendaraannya terlihat. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/25 to-black/35" aria-hidden="true" />
      {/* Sisi kiri sedikit lebih gelap menjaga kontras judul di adegan terang (mis. salju); kanan tetap terang untuk kendaraannya. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/40 via-transparent to-transparent" aria-hidden="true" />

      {/* Di ponsel bagian bawah diberi ruang ekstra supaya tombol obrolan yang melayang di kanan bawah tidak menimpa kolom spesifikasi terakhir. */}
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-32 pt-40 sm:px-8 sm:pb-10 lg:px-10">
        {/* H1 memuat kalimat SEO lengkap (audit 2026-09-30): nama perusahaan dibaca pembaca layar, yang terlihat hanya judulnya. */}
        <Reveal>
          <h1 className="m-0 max-w-4xl">
            <span className="sr-only">Ginnva Shield Indonesia — </span>
            <span className="block text-[2.5rem] font-bold leading-[1.04] tracking-[-0.02em] text-balance sm:text-6xl lg:text-[5.25rem]">
              PPF &amp; Kaca Film Otomotif Premium
            </span>
          </h1>
        </Reveal>

        <Reveal delay={90} className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
          <Link
            href="/quote"
            className="inline-flex h-13 w-full items-center justify-center rounded-full bg-accent px-8 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
          >
            Minta Penawaran
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('product-grid')}
            className="group inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 border-0 bg-transparent px-2 text-base font-semibold text-white [font:inherit] underline decoration-white/40 decoration-1 underline-offset-8 transition-[text-decoration-color] hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
          >
            Lihat produk
            <ArrowDownRight className="size-4.5 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:translate-y-0.5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </Reveal>

        {/* Jalur spesifikasi: tiga kolom dipisah garis tipis 1px, tanpa kotak atau latar, supaya angkanya yang dibaca lebih dulu. */}
        <Reveal delay={180}>
          <ul className="m-0 mt-12 grid list-none grid-cols-3 border-t border-white/25 p-0 sm:mt-16">
            {SPECS.map(({ value, label }, i) => (
              <li key={label} className={`py-5 sm:py-6 ${i > 0 ? 'border-l border-white/25 pl-4 sm:pl-8' : 'pr-4 sm:pr-8'}`}>
                <p className="m-0 text-base font-bold leading-tight tabular-nums sm:text-3xl">{value}</p>
                <p className="m-0 mt-1 text-xs text-white/70 sm:text-sm">{label}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
