'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Expand, X } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

interface CaseStudyItem {
  id: number;
  title: string;
  short_title: string;
  image: string | null;
  vehicle: { id: number; brand: string; model: string } | null;
  film_product: { id: number; name: string; product_type: string } | null;
}

interface Props {
  /** Nilai product_type di tabel film_products: 'window_film' | 'ppf' | 'color_change' */
  productType: string;
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const FALLBACK_IMAGE = '/image/image-coming-soon.webp';
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// "Merek Model · Nama produk" untuk keterangan foto; kosong bila kedua datanya tidak ada.
function captionOf(item: CaseStudyItem): string {
  return [item.vehicle ? `${item.vehicle.brand} ${item.vehicle.model}` : null, item.film_product?.name].filter(Boolean).join(' · ');
}

export default function ProductGalleryDynamic({ productType }: Props) {
  const [cases, setCases] = useState<CaseStudyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<CaseStudyItem | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/case-studies?product_type=${encodeURIComponent(productType)}`, {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Gagal memuat galeri.');
        }
        if (!cancelled) setCases(json.data as CaseStudyItem[]);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Terjadi kesalahan koneksi ke server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productType]);

  // Foto besar: Esc menutup, halaman di belakang dikunci dan Lenis dihentikan selama terbuka.
  useEffect(() => {
    if (!selected) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="product-gallery-title">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:mb-12">
          <div>
            <h2 id="product-gallery-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
              Galeri Hasil Pasang
            </h2>
            <p className="m-0 mt-3 text-base text-muted">Installation Gallery</p>
          </div>
          <Link href="/case" className={`inline-flex items-center gap-2 text-base font-semibold text-ink no-underline hover:text-accent ${FOCUS_RING}`}>
            Lihat semua galeri
            <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </Reveal>

        {loading ? (
          <p role="status" className="m-0 py-10 text-base text-muted">
            Memuat galeri…
          </p>
        ) : null}

        {error ? (
          <div role="alert" className="max-w-xl rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">
            <p className="m-0 font-semibold">Galeri belum bisa dimuat</p>
            <p className="m-0 mt-1 text-sm">{error} Muat ulang halaman, atau coba lagi beberapa saat.</p>
          </div>
        ) : null}

        {!loading && !error && cases.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/25 bg-alt px-6 py-12 text-center">
            <p className="m-0 text-lg font-semibold text-ink">Segera hadir</p>
            <p className="m-0 mt-1 text-base text-muted">Foto hasil pemasangan sedang disiapkan oleh tim kami.</p>
          </div>
        ) : null}

        {!loading && !error && cases.length > 0 ? (
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:gap-5 lg:grid-cols-4">
            {cases.map((item, idx) => {
              const caption = captionOf(item);
              return (
                <Reveal as="li" key={item.id} delay={(idx % 4) * 60} className="m-0">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    aria-label={`Perbesar foto: ${item.title}`}
                    className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-white p-0 text-left transition-colors [font:inherit] hover:border-ink/30 ${FOCUS_RING}`}
                  >
                    <span className="relative block aspect-4/3 w-full overflow-hidden bg-alt">
                      <Image
                        src={item.image || FALLBACK_IMAGE}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        priority={idx < 4}
                        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-2.5 top-2.5 inline-flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:opacity-100">
                        <Expand className="size-4" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                    </span>
                    <span className="block flex-1 border-t border-line px-3.5 py-3 text-sm leading-snug text-ink sm:px-4">{caption || item.short_title}</span>
                  </button>
                </Reveal>
              );
            })}
          </ul>
        ) : null}
      </div>

      {selected ? (
        <div role="dialog" aria-modal="true" aria-label={selected.title} className="fixed inset-0 z-110 flex flex-col bg-neutral-950/95 text-white" onClick={() => setSelected(null)}>
          <div className="flex shrink-0 justify-end px-5 py-4 sm:px-8" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup"
              autoFocus
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 px-4 sm:px-16" onClick={(e) => e.stopPropagation()}>
            <div className="relative size-full">
              <Image src={selected.image || FALLBACK_IMAGE} alt={selected.title} fill sizes="100vw" className="object-contain" priority />
            </div>
          </div>
          <div className="shrink-0 px-5 py-5 text-center sm:px-8" onClick={(e) => e.stopPropagation()}>
            <p className="m-0 text-base leading-snug text-white sm:text-lg">{selected.title}</p>
            {captionOf(selected) ? <p className="m-0 mt-1 text-sm text-white/70">{captionOf(selected)}</p> : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
