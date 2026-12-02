'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Expand, X } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';
import Pagination from '@/components/shared/Pagination';

const PER_PAGE = 9;

interface CaseStudyItem {
  id: number;
  title: string;
  short_title: string;
  image: string | null;
  film_product: { id: number; name: string } | null;
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const FALLBACK_IMAGE = '/image/image-coming-soon.webp';
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// Galeri hasil pemasangan dari API (/api/case-studies). Kartu bergaris tipis dengan foto 4:3, nama produk, dan judul; klik membuka foto besar.
export default function CaseGrid() {
  const [cases, setCases] = useState<CaseStudyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<CaseStudyItem | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/case-studies`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Gagal memuat data galeri.');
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
  }, []);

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

  const totalPages = Math.ceil(cases.length / PER_PAGE);
  const pageItems = cases.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="bg-white py-16 sm:py-24" aria-label="Daftar galeri pemasangan">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        {loading ? (
          <p role="status" className="m-0 py-16 text-center text-base text-muted">
            Memuat galeri…
          </p>
        ) : null}

        {error ? (
          <div role="alert" className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-base text-red-800">
            <p className="m-0 font-semibold">Galeri belum bisa dimuat</p>
            <p className="m-0 mt-1 text-sm">{error} Muat ulang halaman, atau coba lagi beberapa saat.</p>
          </div>
        ) : null}

        {!loading && !error && cases.length === 0 ? (
          <p className="m-0 py-16 text-center text-base text-muted">Belum ada galeri pemasangan yang ditambahkan.</p>
        ) : null}

        {!loading && !error && cases.length > 0 ? (
          <>
            <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {pageItems.map((item, idx) => (
                <Reveal as="li" key={item.id} delay={(idx % 3) * 60} className="m-0">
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
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        priority={page === 1 && idx < 3}
                        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:opacity-100">
                        <Expand className="size-4" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                    </span>
                    <span className="block flex-1 border-t border-line px-5 py-4">
                      <span className="block text-sm text-accent">{item.film_product?.name || 'Ginnva Shield'}</span>
                      <span className="mt-1 block text-lg font-semibold leading-snug text-ink">{item.title}</span>
                    </span>
                  </button>
                </Reveal>
              ))}
            </ul>

            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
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
          <p className="m-0 shrink-0 px-5 py-5 text-center text-sm leading-snug text-white/80 sm:px-8 sm:text-base" onClick={(e) => e.stopPropagation()}>
            {selected.title}
          </p>
        </div>
      ) : null}
    </section>
  );
}
