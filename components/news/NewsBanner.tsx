import React from 'react';
import Image from 'next/image';
import Reveal from '@/components/motion/Reveal';

// Banner halaman Berita. Foto latar: /public/image/news-banner.webp; ganti berkasnya bila ada foto yang lebih baru.
export default function NewsBanner() {
  return (
    <section className="relative isolate flex min-h-[40svh] items-end overflow-hidden bg-neutral-950 text-white sm:min-h-[46svh]">
      <Image src="/image/news-banner.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/40 to-black/50" />

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:px-10">
        <Reveal>
          <h1 className="m-0 text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">Berita</h1>
          <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Kabar terbaru, tips perawatan PPF dan kaca film, serta informasi produk dari Ginnva.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
