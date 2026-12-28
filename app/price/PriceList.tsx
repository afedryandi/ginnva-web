'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import KacaFilm from './KacaFilm';
import Ppf from './Ppf';
import { API_BASE, TOKEN_STORAGE_KEY, Field, ErrorBox, INPUT, BTN_PRIMARY, FOCUS_RING } from './ui';

const TABS = [
  { key: 'kaca', label: 'Kaca Film' },
  { key: 'ppf', label: 'PPF' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function PriceList() {
  const [token, setToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loggingIn, setLoggingIn] = useState(false);
  const [tab, setTab] = useState<TabKey>('kaca');

  // Sesi dipulihkan dari localStorage (tahan muat ulang; tetap ikut kedaluwarsa 8 jam di server).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TOKEN_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi dengan localStorage
      if (saved) setToken(saved);
    } catch {
      // localStorage bisa gagal (mode privat dll); cukup login ulang.
    }
    setAuthChecked(true);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // lihat catatan di atas
    }
  }, []);

  const expired = useCallback(() => {
    logout();
    setAuthError('Sesi sudah berakhir, silakan login ulang.');
  }, [logout]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(loginForm) });
      const body = await res.json().catch(() => null);

      if (!res.ok || !body?.success) {
        if (res.status === 401) {
          setAuthError(body?.message || 'Username atau password salah.');
        } else if (res.status === 422) {
          setAuthError('Username dan password wajib diisi.');
        } else {
          // Status lain berarti masalah di server; teks mentah dari server membingungkan untuk sales.
          setAuthError('Server sedang bermasalah, coba beberapa saat lagi. Kalau masih gagal, hubungi admin Ginnva.');
        }
        return;
      }

      setToken(body.token);
      try {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, body.token);
      } catch {
        // sesi tetap jalan di memori walau tidak bisa disimpan
      }
    } catch {
      setAuthError('Tidak bisa terhubung ke server. Coba lagi.');
    } finally {
      setLoggingIn(false);
    }
  };

  // Hindari kilatan form login sebelum sesi dicek.
  if (!authChecked) {
    return (
      <Shell>
        <p role="status" className="m-0 text-base text-muted">Memuat…</p>
      </Shell>
    );
  }

  if (!token) {
    return (
      <Shell>
        <Heading />
        <form onSubmit={handleLogin} className="mt-6">
          <Field id="pl-username" label="Username">
            <input id="pl-username" type="text" autoComplete="username" required className={INPUT} value={loginForm.username}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))} />
          </Field>
          <Field id="pl-password" label="Password" className="mt-4">
            <input id="pl-password" type="password" autoComplete="current-password" required className={INPUT} value={loginForm.password}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))} />
          </Field>
          <button type="submit" disabled={loggingIn} className={`${BTN_PRIMARY} mt-6`}>
            {loggingIn ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : null}
            {loggingIn ? 'Memproses…' : 'Login'}
          </button>
        </form>
        {authError ? <ErrorBox>{authError}</ErrorBox> : null}
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="flex items-start justify-between gap-4">
        <Heading />
        <button type="button" onClick={logout} className={`shrink-0 cursor-pointer border-0 bg-transparent p-1 text-sm text-muted underline underline-offset-4 [font:inherit] hover:text-ink ${FOCUS_RING}`}>
          Keluar
        </button>
      </div>

      <div role="tablist" aria-label="Jenis price list" className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-alt p-1">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" id={`tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`panel-${t.key}`} onClick={() => setTab(t.key)}
            className={`h-10 cursor-pointer rounded-full border-0 text-sm font-semibold [font-family:inherit] ${tab === t.key ? 'bg-ink text-white' : 'bg-transparent text-muted hover:text-ink'} ${FOCUS_RING}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Kedua tab tetap terpasang supaya isian tidak hilang saat berpindah tab. */}
      <div role="tabpanel" id="panel-kaca" aria-labelledby="tab-kaca" hidden={tab !== 'kaca'}>
        <KacaFilm token={token} onExpired={expired} />
      </div>
      <div role="tabpanel" id="panel-ppf" aria-labelledby="tab-ppf" hidden={tab !== 'ppf'}>
        <Ppf token={token} onExpired={expired} />
      </div>
    </Shell>
  );
}

function Heading() {
  return (
    <div>
      <h1 className="m-0 text-2xl font-bold leading-tight tracking-[-0.02em] text-ink">Price List</h1>
    </div>
  );
}

// Alat internal tanpa header/footer situs: kartu tunggal di tengah, lebarnya mengikuti HP karena dipakai sales di lapangan.
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-alt px-4 pb-16 pt-6 sm:pt-12">
      <div className="mx-auto max-w-md rounded-xl border border-line bg-white p-5 sm:p-7">{children}</div>
    </main>
  );
}
