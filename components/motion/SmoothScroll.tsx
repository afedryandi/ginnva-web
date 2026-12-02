'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Smooth scroll (Lenis) hanya untuk perangkat dengan mouse. Di layar sentuh gulir bawaan sudah halus, dan pengguna yang meminta kurangi gerakan
 * tidak disentuh sama sekali. Instance disimpan di window.__lenis supaya tombol gulir (mis. panah di hero) bisa memakainya.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (reduce || touch) return;

    // Elemen yang punya area gulir sendiri (daftar pilihan, panel chat, dst.) dibiarkan menggulir sendiri; tanpa ini roda mouse
    // di atasnya malah menggulir halaman. Cukup berlaku bila isinya memang lebih tinggi dari kotaknya.
    const hasOwnScroll = (node: HTMLElement) => {
      for (let el: HTMLElement | null = node; el && el !== document.body; el = el.parentElement) {
        const overflowY = getComputedStyle(el).overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) return true;
      }
      return false;
    };

    const lenis = new Lenis({ lerp: 0.2, wheelMultiplier: 1.1, prevent: hasOwnScroll });
    window.__lenis = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}
