'use client';

import React, { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Perilaku papan ketik untuk modal (panduan Web Interface Guidelines, audit 2026-11-30): Escape menutup, fokus pindah ke dalam modal saat dibuka,
 * Tab tidak keluar dari modal, dan fokus kembali ke tombol pemicu saat ditutup. Dipasang sebagai anak pertama elemen `role="dialog"`; komponen
 * ini tidak menampilkan apa pun selain penanda tersembunyi untuk menemukan dialognya.
 */
export default function ModalBehavior({ onClose }: { onClose: () => void }) {
  const marker = useRef<HTMLSpanElement>(null);
  const closeRef = useRef(onClose);

  // Simpan penutup terbaru di effect (bukan saat render) supaya pendengar Escape selalu memanggil versi terkini.
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = marker.current?.closest<HTMLElement>('[role="dialog"]');
    if (!dialog) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const items = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');

    // Fokus awal: elemen pertama yang bisa difokus (tombol tutup), supaya pembaca layar dan papan ketik mulai dari dalam modal.
    const first = items()[0];
    if (first) first.focus();
    else {
      dialog.tabIndex = -1;
      dialog.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
        return;
      }

      if (e.key !== 'Tab') return;

      const list = items();
      if (list.length === 0) {
        e.preventDefault();
        return;
      }

      const firstEl = list[0];
      const lastEl = list[list.length - 1];
      const active = document.activeElement;

      if (!dialog.contains(active)) {
        e.preventDefault();
        firstEl.focus();
      } else if (e.shiftKey && active === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && active === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, []);

  return <span ref={marker} hidden aria-hidden="true" />;
}
