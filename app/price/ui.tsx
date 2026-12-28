'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

// Bagian bersama kedua tab price list: pemanggil API, gaya, dan komponen isian.

// Backend production (api.ginnva.id), sama seperti halaman lain di situs ini.
// Sebelumnya menunjuk ke server DEV (api-dev.ginnva.id), yang ikut mati saat server lama berhenti (2026-11-21).
export const API_BASE = `${process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id'}/api/pricelist`;

export const TOKEN_STORAGE_KEY = 'pricelist_kacafilm_token';

export function rupiah(n: number): string {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export async function apiFetch<T>(path: string, token: string | null, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });

  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.success) {
    const message = body?.message || `Gagal memuat data (${res.status}).`;
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return body.data as T;
}

// ---- Gaya bersama ----
export const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
export const INPUT = `block h-12 w-full rounded-lg border border-ink/25 bg-white px-3.5 text-base text-ink placeholder:text-muted-2 focus:border-ink disabled:cursor-not-allowed disabled:bg-alt disabled:text-muted-2 ${FOCUS_RING}`;
export const BTN_PRIMARY = `inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-accent px-6 text-base font-semibold text-white transition-colors [font:inherit] hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;
export const BTN_OUTLINE = `inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border border-ink/25 bg-white px-6 text-base font-semibold text-ink transition-colors [font:inherit] hover:border-ink ${FOCUS_RING}`;

export function Field({ id, label, className = '', children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}

export function ErrorBox({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="mb-4 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm leading-relaxed text-red-800">
      {children}
    </div>
  );
}

export function Row({ label, value, total }: { label: string; value: string; total?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${total ? 'mt-2 border-t-2 border-ink pt-3' : 'py-1.5'}`}>
      <dt className={total ? 'text-lg font-bold text-ink' : 'text-base text-muted'}>{label}</dt>
      <dd className={`m-0 tabular-nums ${total ? 'text-2xl font-bold text-ink' : 'text-base text-ink/85'}`}>{value}</dd>
    </div>
  );
}

// Combobox (input ketik-cari + dropdown) menggantikan <input list=datalist> --
// datalist di iOS Safari tidak menampilkan panah/daftar saat diketuk (cuma
// saran sempit setelah mengetik), jadi merek/tipe tidak kelihatan bisa
// dipilih. Ini tampil seperti <select> (panah, daftar tap-able) tapi tetap
// bisa difilter dengan mengetik. Font input 16px supaya iOS tidak auto-zoom.
// Papan ketik: panah atas/bawah memindah sorotan, Enter memilih, Esc menutup.
export function Combobox({
  id,
  value,
  options,
  onChange,
  placeholder,
  disabled,
}: {
  id: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const listId = `${id}-list`;

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
    };
  }, [open]);

  const q = query.trim().toLowerCase();
  const filtered = q ? options.filter((o) => o.toLowerCase().includes(q)) : options;

  const choose = (o: string) => {
    onChange(o);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open && filtered[active]) {
      e.preventDefault();
      choose(filtered[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        className={`${INPUT} pr-10`}
        value={open ? query : value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onFocus={() => { setQuery(''); setActive(0); setOpen(true); }}
        // Setelah memilih, fokus masih di kolom ini sehingga onFocus tidak jalan lagi: klik harus membuka daftar sendiri.
        onClick={() => { if (!open) { setQuery(''); setActive(0); setOpen(true); } }}
        onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
        onKeyDown={onKeyDown}
      />
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" strokeWidth={1.8} aria-hidden="true" />
      {open && !disabled ? (
        <ul
          id={listId}
          role="listbox"
          data-lenis-prevent
          className="absolute inset-x-0 top-full z-20 m-0 mt-1 max-h-60 list-none overflow-y-auto overscroll-contain rounded-lg border border-ink/20 bg-white p-0"
        >
          {filtered.length === 0 ? <li className="px-3.5 py-3 text-sm text-muted">Tidak ditemukan</li> : null}
          {filtered.map((o, i) => (
            <li
              key={o}
              role="option"
              aria-selected={o === value}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(o);
              }}
              onMouseEnter={() => setActive(i)}
              className={`m-0 cursor-pointer border-b border-line px-3.5 py-3 text-base text-ink last:border-b-0 ${i === active ? 'bg-alt' : 'bg-white'} ${o === value ? 'font-semibold' : ''}`}
            >
              {o}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
