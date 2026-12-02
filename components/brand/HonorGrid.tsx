'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

export interface HonorItem {
  src: string;
  caption: string;
}

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// Grid sertifikat: kartu bergaris tipis dengan sertifikat di atas dan nama resminya di bawah. Mengeklik kartu membuka tampilan besar (sertifikat
// berisi tulisan kecil yang tak terbaca di ukuran kartu) dengan tombol sebelumnya/berikutnya, panah keyboard, dan Esc untuk menutup.
export default function HonorGrid({ items }: { items: HonorItem[] }) {
  const [active, setActive] = useState<number | null>(null);

  const close = useCallback(() => setActive(null), []);
  const step = useCallback(
    (dir: 1 | -1) => setActive((i) => (i === null ? i : (i + dir + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (active === null) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [active, close, step]);

  const current = active === null ? null : items[active];

  return (
    <>
      <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => (
          <Reveal as="li" key={item.src} delay={(i % 4) * 60} className="m-0">
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Perbesar: ${item.caption}`}
              className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-white p-0 text-left transition-colors [font:inherit] hover:border-ink/30 ${FOCUS_RING}`}
            >
              <span className="relative block aspect-3/4 w-full bg-white p-3">
                <span className="relative block size-full">
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                </span>
                <span className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full border border-line bg-white text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Expand className="size-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
              </span>
              <span className="block flex-1 border-t border-line px-4 py-3.5 text-sm leading-snug text-muted">{item.caption}</span>
            </button>
          </Reveal>
        ))}
      </ul>

      {current ? (
        <div role="dialog" aria-modal="true" aria-label={current.caption} className="fixed inset-0 z-110 flex flex-col bg-neutral-950/95 text-white" onClick={close}>
          <div className="flex shrink-0 items-center justify-between gap-4 px-5 py-4 sm:px-8" onClick={(e) => e.stopPropagation()}>
            <p className="m-0 text-sm tabular-nums text-white/70">
              {(active ?? 0) + 1} / {items.length}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Tutup"
              autoFocus
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Sertifikat sebelumnya"
              className="absolute left-2 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-neutral-950/60 text-white hover:border-white focus-visible:outline-2 focus-visible:outline-white sm:left-6"
            >
              <ChevronLeft className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </button>

            <div className="relative h-full w-full max-w-3xl">
              <Image key={current.src} src={current.src} alt={current.caption} fill sizes="(max-width: 768px) 100vw, 768px" className="object-contain" priority />
            </div>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Sertifikat berikutnya"
              className="absolute right-2 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-neutral-950/60 text-white hover:border-white focus-visible:outline-2 focus-visible:outline-white sm:right-6"
            >
              <ChevronRight className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          <p className="m-0 shrink-0 px-5 py-5 text-center text-sm leading-snug text-white/80 sm:px-8 sm:text-base" onClick={(e) => e.stopPropagation()}>
            {current.caption}
          </p>
        </div>
      ) : null}
    </>
  );
}
