import React from 'react';
import { Metadata } from 'next';
import { seoDefaults, canonical } from '@/config/seo';
import Image from 'next/image';
import Reveal from '@/components/motion/Reveal';
import QuoteForm from './QuoteForm';

export const metadata: Metadata = {
  ...seoDefaults,
  ...canonical('/quote'),
  title: 'Minta Penawaran Harga PPF & Kaca Film — Ginnva Shield Indonesia',
  description: 'Ajukan permintaan penawaran harga pemasangan Paint Protection Film atau Kaca Film Ginnva untuk kendaraan Anda. Gratis konsultasi.',
  openGraph: {
    ...seoDefaults.openGraph,
    title: 'Minta Penawaran Harga PPF & Kaca Film — Ginnva Shield Indonesia',
    description: 'Ajukan permintaan penawaran harga pemasangan Paint Protection Film atau Kaca Film Ginnva untuk kendaraan Anda. Gratis konsultasi.',
    url: 'https://ginnva.id/quote',
  },
  twitter: {
    ...seoDefaults.twitter,
    title: 'Minta Penawaran Harga PPF & Kaca Film — Ginnva Shield Indonesia',
    description: 'Ajukan permintaan penawaran harga pemasangan Paint Protection Film atau Kaca Film Ginnva untuk kendaraan Anda. Gratis konsultasi.',
  },
};

export default function QuotePage() {
  return (
    <main data-page="quote" data-nav="services" className="min-h-[80vh] bg-white">
      {/* Banner atas. Foto latar: /public/image/price-navbar.webp; ganti berkasnya bila ada foto yang lebih baru. */}
      <section className="relative isolate flex min-h-[40svh] items-end overflow-hidden bg-neutral-950 text-white sm:min-h-[46svh]">
        <Image src="/image/price-navbar.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/40 to-black/50" />
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:px-10">
          <Reveal>
            <h1 className="m-0 text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">Minta Penawaran</h1>
            <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Pilih produk, isi data mobil dan kontak, lalu tim Ginnva akan menghubungi Anda lewat WhatsApp.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-24" aria-labelledby="quote-title">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-10 sm:mb-14">
            <h2 id="quote-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
              Pilih produk
            </h2>
            <p className="m-0 mt-3 text-base text-muted">Klik salah satu produk untuk membuka formulir.</p>
          </Reveal>

          <QuoteForm />
        </div>
      </section>
    </main>
  );
}