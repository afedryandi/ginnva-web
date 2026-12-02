import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { seoDefaults, canonical } from '@/config/seo';
import Image from 'next/image';
import Reveal from '@/components/motion/Reveal';
import WarrantyForm from './WarrantyForm';

export const metadata: Metadata = {
  ...seoDefaults,
  ...canonical('/warranty'),
  title: 'Cek Garansi Ginnva — Verifikasi E-Warranty Online',
  description: 'Cek status garansi produk Ginnva Anda secara online. Masukkan nomor garansi atau plat kendaraan untuk verifikasi langsung.',
  openGraph: {
    ...seoDefaults.openGraph,
    title: 'Cek Garansi Ginnva — Verifikasi E-Warranty Online',
    description: 'Cek status garansi produk Ginnva Anda secara online. Masukkan nomor garansi atau plat kendaraan untuk verifikasi langsung.',
    url: 'https://ginnva.id/warranty',
  },
  twitter: {
    ...seoDefaults.twitter,
    title: 'Cek Garansi Ginnva — Verifikasi E-Warranty Online',
    description: 'Cek status garansi produk Ginnva Anda secara online. Masukkan nomor garansi atau plat kendaraan untuk verifikasi langsung.',
  },
};

export default function CekGaransiPage() {
  return (
    <main data-page="warranty-check" data-nav="services" className="min-h-[80vh] bg-white">
      {/* Banner atas. Foto latar: /public/image/warranty-banner.webp; ganti berkasnya bila ada foto yang lebih baru. */}
      <section className="relative isolate flex min-h-[40svh] items-end overflow-hidden bg-neutral-950 text-white sm:min-h-[46svh]">
        <Image src="/image/warranty-banner.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/40 to-black/50" />
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:px-10">
          <Reveal>
            <h1 className="m-0 text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">E-Warranty Check</h1>
            <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Verifikasi garansi resmi Ginnva dan unduh sertifikat Anda.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Konten Formulir & Interaksi.
          Suspense WAJIB di sini karena WarrantyForm pakai useSearchParams()
          (baca ?code= dari URL hasil scan QR) — tanpa boundary ini, Next.js
          App Router akan gagal saat build/static generation. */}
      <Suspense fallback={null}>
        <WarrantyForm />
      </Suspense>
    </main>
  );
}