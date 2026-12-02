import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/motion/Reveal';

// Banner halaman Galeri Pemasangan. Navbar di halaman ini putih (bukan transparan), jadi isi banner diberi ruang atas yang cukup dan foto diberi
// lapisan gelap netral supaya teks putih terbaca. Foto latar: /public/image/case-banner.webp; ganti berkasnya bila ada foto yang lebih baru.
export default function CaseBanner() {
  return (
    <section className="relative isolate flex min-h-[46svh] items-end overflow-hidden bg-neutral-950 text-white sm:min-h-[52svh]">
      <Image src="/image/case-banner.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/40 to-black/50" />

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:px-10">
        <Reveal>
          <h1 className="m-0 max-w-3xl text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">Galeri Pemasangan</h1>
          <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Hasil pemasangan PPF dan kaca film Ginnva pada berbagai kendaraan, dikerjakan installer bersertifikasi di GINNVA House, PIK 2.
          </p>
        </Reveal>
        <Reveal delay={120} className="mt-7">
          <Link
            href="/quote"
            className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Minta penawaran
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
