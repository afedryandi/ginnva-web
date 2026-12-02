'use client';

import React from 'react';

/**
 * "Lewati ke konten utama" untuk pengguna papan ketik dan pembaca layar. Halaman memakai <main> masing-masing (kadang di dalam <main> pembungkus
 * SiteChrome), jadi tujuannya dicari saat diklik, bukan lewat id tetap.
 */
export default function SkipLink() {
  const jump = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const main = document.querySelector<HTMLElement>('main');
    if (!main) return;

    e.preventDefault();
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  };

  return (
    <a href="#main" className="skip-link" onClick={jump}>
      Lewati ke konten utama
    </a>
  );
}
