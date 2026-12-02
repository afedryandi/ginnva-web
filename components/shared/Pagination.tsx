'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

// Bikin daftar nomor halaman yang ditampilkan, dengan "..." kalau
// jumlah halamannya banyak (mis. 1 2 3 ... 8 9 10).
function getPageNumbers(page: number, totalPages: number): (number | '...')[] {
  const delta = 1;
  const range: (number | '...')[] = [];
  const left = Math.max(2, page - delta);
  const right = Math.min(totalPages - 1, page + delta);

  range.push(1);
  if (left > 2) range.push('...');
  for (let i = left; i <= right; i++) range.push(i);
  if (right < totalPages - 1) range.push('...');
  if (totalPages > 1) range.push(totalPages);

  return range;
}

const BUTTON =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-full border text-sm font-semibold tabular-nums transition-colors [font:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// Navigasi halaman (dipakai Galeri Pemasangan dan Berita). Tombol bulat 44px; halaman aktif berwarna gelap, panah dimatikan di ujung.
export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(page, totalPages);

  const go = (p: number) => {
    if (p < 1 || p > totalPages || p === page) return;
    onChange(p);
    // Scroll ke atas grid supaya user langsung lihat halaman baru,
    // bukan cuma konten berganti di luar layar.
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="mt-12 flex flex-wrap items-center justify-center gap-2 sm:mt-16" aria-label="Navigasi halaman">
      <button
        type="button"
        className={`${BUTTON} border-line bg-white text-ink hover:border-ink/40 disabled:cursor-default disabled:text-muted-2 disabled:hover:border-line`}
        onClick={() => go(page - 1)}
        disabled={page === 1}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </button>

      {pages.map((p, idx) =>
        p === '...' ? (
          <span key={`dots-${idx}`} className="inline-flex size-11 items-center justify-center text-muted-2" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className={`${BUTTON} ${p === page ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink/40'}`}
            onClick={() => go(p)}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`Halaman ${p}`}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        className={`${BUTTON} border-line bg-white text-ink hover:border-ink/40 disabled:cursor-default disabled:text-muted-2 disabled:hover:border-line`}
        onClick={() => go(page + 1)}
        disabled={page === totalPages}
        aria-label="Halaman berikutnya"
      >
        <ChevronRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </button>
    </nav>
  );
}
