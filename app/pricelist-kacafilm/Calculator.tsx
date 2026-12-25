'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Check, ChevronDown, Loader2 } from 'lucide-react';

// Backend production (api.ginnva.id), sama seperti halaman lain di situs ini.
// Sebelumnya menunjuk ke server DEV (api-dev.ginnva.id), yang ikut mati saat server lama berhenti (2026-11-21).
const API_BASE = `${process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id'}/api/pricelist`;

const TOKEN_STORAGE_KEY = 'pricelist_kacafilm_token';

// Pilihan produk per posisi -- HARUS persis sama dengan nama Produk di
// tab "Harga" Google Sheets. Sesuaikan di sini kalau daftar berubah.
const PRODUCT_OPTIONS: Record<'depan' | 'samping' | 'belakang' | 'sunroof', string[]> = {
  depan: ['A70', 'H70', 'H30'],
  samping: ['H70', 'H30', 'H15', 'H08'],
  belakang: ['H70', 'H30', 'H15', 'H08'],
  sunroof: ['A70', 'H30', 'H15', 'H08'],
};

// Tingkat kegelapan, hanya untuk tampilan di pilihan produk (nilai yang dikirim dan dicari harganya tetap nama produknya, mis. "H70").
const GELAP_LABEL: Record<string, string> = {
  A70: '20%',
  H70: '20%',
  H30: '40%',
  H15: '60%',
  H08: '80%',
};

type CarSqm = {
  sqmDepan: number;
  sqmSamping: number;
  sqmBelakang: number;
  sqmSunroof: number;
  // Ukuran potong (cm), teks "PxLxJumlah + ...". Kosong/tidak ada kalau belum diisi.
  ukuranDepan?: string;
  ukuranSamping?: string;
  ukuranBelakang?: string;
  ukuranSunroof?: string;
};

type Posisi = 'depan' | 'samping' | 'belakang' | 'sunroof';

const POSISI_LABEL: Record<Posisi, string> = {
  depan: 'Depan',
  samping: 'Samping',
  belakang: 'Belakang',
  sunroof: 'Sun Roof',
};

function rupiah(n: number): string {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

async function apiFetch<T>(path: string, token: string | null, init?: RequestInit): Promise<T> {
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

export default function Calculator() {
  const [token, setToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loggingIn, setLoggingIn] = useState(false);

  const [brands, setBrands] = useState<string[]>([]);
  const [hargaMap, setHargaMap] = useState<Record<string, number>>({});
  const [dataError, setDataError] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const [merek, setMerek] = useState('');
  const [tipeList, setTipeList] = useState<string[]>([]);
  const [tipe, setTipe] = useState('');
  const [tipeLoading, setTipeLoading] = useState(false);

  const [carSqm, setCarSqm] = useState<CarSqm | null>(null);
  const [carLoading, setCarLoading] = useState(false);

  const [produk, setProduk] = useState<Record<Posisi, string>>({
    depan: '',
    samping: '',
    belakang: '',
    sunroof: '',
  });
  const [diskon, setDiskon] = useState(0);

  // Invoice draf di admin panel dari isian ini (nama pelanggan dan plat dilengkapi staf di panel).
  const [sendingInvoice, setSendingInvoice] = useState(false);
  const [bookingNumber, setBookingNumber] = useState('');
  const [invoiceResult, setInvoiceResult] = useState<{ nomor: string; total: number; booking?: string; pelanggan?: string } | null>(null);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

  // ---- Restore sesi dari localStorage (tahan reload, tetap ikut expiry 8 jam sisi server) ----
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TOKEN_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi dengan localStorage / fetch / reset pilihan turunan
      if (saved) setToken(saved);
    } catch {
      // localStorage bisa gagal (private mode dll) -- login ulang saja, bukan error fatal.
    }
    setAuthChecked(true);
  }, []);

  const handleLogout = useCallback(() => {
    setToken(null);
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // diamkan, lihat catatan di atas
    }
  }, []);

  const handleLoginSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setLoggingIn(true);
      try {
        const res = await fetch(`${API_BASE}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(loginForm),
        });
        const body = await res.json().catch(() => null);

        if (!res.ok || !body?.success) {
          if (res.status === 401) {
            // Backend PricelistController::login() balas 401 kalau
            // username/password tidak cocok dgn akun bersama di .env.
            setAuthError(body?.message || 'Username atau password salah.');
          } else if (res.status === 422) {
            setAuthError('Username dan password wajib diisi.');
          } else {
            // Status lain (404/500/dll) berarti ada masalah di server --
            // jangan tampilkan teks mentah dari server (mis. pesan
            // routing Laravel), itu membingungkan utk sales.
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
    },
    [loginForm],
  );

  // ---- Muat data awal (merek + harga) begitu sudah login ----
  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi dengan localStorage / fetch / reset pilihan turunan
    setDataLoading(true);
    setDataError(null);

    Promise.all([
      apiFetch<string[]>('/brands', token),
      apiFetch<Record<string, number>>('/prices', token),
    ])
      .then(([brandList, prices]) => {
        if (cancelled) return;
        // Nama dipaksa string: bila API mengirim angka (mis. model "320"), pencarian .toLowerCase() di Combobox crash.
        setBrands(brandList.map(String));
        setHargaMap(prices);
      })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        if (err.status === 401) {
          handleLogout();
          setAuthError('Sesi Anda sudah berakhir, silakan login ulang.');
          return;
        }
        setDataError(err.message);
      })
      .finally(() => {
        if (!cancelled) setDataLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, handleLogout]);

  // ---- Muat tipe mobil begitu merek berganti ----
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi dengan localStorage / fetch / reset pilihan turunan
    setTipe('');
    setTipeList([]);
    setCarSqm(null);
    setProduk({ depan: '', samping: '', belakang: '', sunroof: '' });

    // Fitur search (diminta user) -- Merek sekarang input teks dengan
    // datalist, bukan <select> polos, supaya sales bisa CARI merek dari
    // ratusan opsi tanpa scroll manual. Guard exact-match ini mencegah
    // fetch /models terpicu tiap ketikan huruf saat mengetik (yang belum
    // tentu cocok merek manapun) -- cuma jalan begitu teksnya benar-benar
    // sama persis dengan salah satu opsi di `brands` (baik dipilih dari
    // datalist maupun diketik lengkap manual).
    if (!merek || !token || !brands.includes(merek)) return;

    let cancelled = false;
    setTipeLoading(true);

    apiFetch<string[]>(`/models?brand=${encodeURIComponent(merek)}`, token)
      .then((list) => {
        if (!cancelled) setTipeList(list.map(String));
      })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        if (err.status === 401) {
          handleLogout();
          setAuthError('Sesi Anda sudah berakhir, silakan login ulang.');
          return;
        }
        setDataError(err.message);
      })
      .finally(() => {
        if (!cancelled) setTipeLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [merek, token, handleLogout, brands]);

  // ---- Muat SQM mobil begitu tipe berganti ----
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi dengan localStorage / fetch / reset pilihan turunan
    setCarSqm(null);
    setProduk({ depan: '', samping: '', belakang: '', sunroof: '' });

    if (!merek || !tipe || !token || !tipeList.includes(tipe)) return;

    let cancelled = false;
    setCarLoading(true);

    apiFetch<CarSqm>(`/car?brand=${encodeURIComponent(merek)}&tipe=${encodeURIComponent(tipe)}`, token)
      .then((sqm) => {
        if (!cancelled) setCarSqm(sqm);
      })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        if (err.status === 401) {
          handleLogout();
          setAuthError('Sesi Anda sudah berakhir, silakan login ulang.');
          return;
        }
        setDataError(err.message);
      })
      .finally(() => {
        if (!cancelled) setCarLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [merek, tipe, token, handleLogout, tipeList]);

  // "45x85x2 + 63x45x2" -> ["45 × 85 cm (2)", "63 × 45 cm (2)"]. Teks lain (mis. "FS") tampil apa adanya.
  const ukuranFor = (posisi: Posisi): string[] => {
    const teks = {
      depan: carSqm?.ukuranDepan,
      samping: carSqm?.ukuranSamping,
      belakang: carSqm?.ukuranBelakang,
      sunroof: carSqm?.ukuranSunroof,
    }[posisi];
    if (!teks) return [];
    return teks.split('+').map((potongan) => {
      const [p, l, jumlah] = potongan.trim().split(/\s*[x*×]\s*/i);
      return l ? `${p} × ${l} cm${jumlah ? ` (${jumlah})` : ''}` : potongan.trim();
    });
  };

  const sqmFor = useCallback(
    (posisi: Posisi): number => {
      if (!carSqm) return 0;
      return {
        depan: carSqm.sqmDepan,
        samping: carSqm.sqmSamping,
        belakang: carSqm.sqmBelakang,
        sunroof: carSqm.sqmSunroof,
      }[posisi];
    },
    [carSqm],
  );

  const hargaPerPosisi = useMemo(() => {
    const result: Record<Posisi, number> = { depan: 0, samping: 0, belakang: 0, sunroof: 0 };
    (Object.keys(PRODUCT_OPTIONS) as Posisi[]).forEach((posisi) => {
      const sqm = sqmFor(posisi);
      const p = produk[posisi];
      if (sqm > 0 && p) {
        result[posisi] = Math.round(sqm * (hargaMap[p] || 0));
      }
    });
    return result;
  }, [produk, hargaMap, sqmFor]);

  const subtotal = useMemo(
    () => Object.values(hargaPerPosisi).reduce((a, b) => a + b, 0),
    [hargaPerPosisi],
  );
  const diskonRupiah = Math.round((subtotal * diskon) / 100);
  const total = subtotal - diskonRupiah;

  const noSunroof = carSqm !== null && carSqm.sqmSunroof <= 0;

  const resetForm = () => {
    setMerek('');
    setTipe('');
    setTipeList([]);
    setCarSqm(null);
    setProduk({ depan: '', samping: '', belakang: '', sunroof: '' });
    setDiskon(0);
    setBookingNumber('');
    setInvoiceResult(null);
    setInvoiceError(null);
  };

  // Kirim pilihan ke server: luas dan harga dihitung ulang di sana, lalu invoice draf muncul di menu Invoice admin panel.
  const handleSendInvoice = async () => {
    if (!token || sendingInvoice) return;

    if (subtotal <= 0) {
      setInvoiceError('Pilih mobil dan produk dulu sampai harga muncul.');
      return;
    }

    setSendingInvoice(true);
    setInvoiceError(null);
    setInvoiceResult(null);

    try {
      const res = await apiFetch<{ invoice_number: string; total: number; booking_number?: string; customer_name?: string }>('/invoice', token, {
        method: 'POST',
        body: JSON.stringify({ brand: merek, tipe, produk, diskon, booking_number: bookingNumber.trim() || undefined }),
      });
      setInvoiceResult({ nomor: res.invoice_number, total: res.total, booking: res.booking_number, pelanggan: res.customer_name });
    } catch (err) {
      const e = err as Error & { status?: number };

      if (e.status === 401) {
        handleLogout();
        setAuthError('Sesi Anda sudah berakhir, silakan login ulang.');
      } else {
        setInvoiceError(e.message);
      }
    } finally {
      setSendingInvoice(false);
    }
  };

  // ---- Belum siap cek sesi (hindari flash tombol login) ----
  if (!authChecked) {
    return (
      <Shell>
        <p role="status" className="m-0 text-base text-muted">Memuat…</p>
      </Shell>
    );
  }

  // ---- Belum login ----
  if (!token) {
    return (
      <Shell>
        <Heading />
        <form onSubmit={handleLoginSubmit} className="mt-6">
          <Field id="pl-username" label="Username">
            <input
              id="pl-username"
              type="text"
              autoComplete="username"
              required
              className={INPUT}
              value={loginForm.username}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
            />
          </Field>

          <Field id="pl-password" label="Password" className="mt-4">
            <input
              id="pl-password"
              type="password"
              autoComplete="current-password"
              required
              className={INPUT}
              value={loginForm.password}
              onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
            />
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
        <button type="button" onClick={handleLogout} className={`shrink-0 cursor-pointer border-0 bg-transparent p-1 text-sm text-muted underline underline-offset-4 [font:inherit] hover:text-ink ${FOCUS_RING}`}>
          Keluar
        </button>
      </div>

      {dataError ? <ErrorBox>{dataError}</ErrorBox> : null}
      {dataLoading ? <p role="status" className="m-0 mt-6 text-base text-muted">Memuat data…</p> : null}

      {!dataLoading ? (
        <>
          <div className="mt-6 grid gap-4">
            <Field id="pl-merek" label="Merek mobil">
              <Combobox id="pl-merek" value={merek} options={brands} placeholder="Ketik atau pilih merek" onChange={setMerek} />
            </Field>

            <Field id="pl-tipe" label="Tipe mobil">
              <Combobox
                id="pl-tipe"
                value={tipe}
                options={tipeList}
                disabled={!merek || tipeLoading}
                placeholder={tipeLoading ? 'Memuat…' : merek ? 'Ketik atau pilih tipe' : 'Pilih merek dulu'}
                onChange={setTipe}
              />
            </Field>
          </div>

          {carLoading ? <p role="status" className="m-0 mt-4 text-sm text-muted">Memuat ukuran…</p> : null}

          {/* Produk per posisi kaca: harga tiap baris muncul setelah mobil dan produk dipilih. */}
          <div className="mt-6 border-t border-ink/15">
            {(Object.keys(PRODUCT_OPTIONS) as Posisi[]).map((posisi) => (
              <div key={posisi} className="border-b border-line py-4">
                <label htmlFor={`pl-${posisi}`} className="mb-2 block text-sm font-medium text-ink">
                  {POSISI_LABEL[posisi]}
                  {sqmFor(posisi) > 0 ? <span className="ml-2 font-normal text-muted tabular-nums">{sqmFor(posisi).toLocaleString('id-ID', { maximumFractionDigits: 2 })} m²</span> : null}
                </label>
                {sqmFor(posisi) > 0 && ukuranFor(posisi).length > 0 ? (
                  <ul className="m-0 mb-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm text-muted tabular-nums">
                    {ukuranFor(posisi).map((ukuran, i) => (
                      <li key={i}>{ukuran}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="flex items-center gap-3">
                  <select
                    id={`pl-${posisi}`}
                    className={`${INPUT} min-w-0 flex-1`}
                    value={produk[posisi]}
                    disabled={!carSqm || (posisi === 'sunroof' && noSunroof)}
                    onChange={(e) => setProduk((prev) => ({ ...prev, [posisi]: e.target.value }))}
                  >
                    <option value="">Pilih produk</option>
                    {PRODUCT_OPTIONS[posisi].map((p) => (
                      <option key={p} value={p}>{GELAP_LABEL[p] ? `${p} · ${GELAP_LABEL[p]}` : p}</option>
                    ))}
                  </select>
                  <span className={`w-28 shrink-0 text-right text-base tabular-nums ${hargaPerPosisi[posisi] > 0 ? 'font-semibold text-ink' : 'text-muted-2'}`}>
                    {rupiah(hargaPerPosisi[posisi])}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {noSunroof ? <p className="m-0 mt-3 text-sm text-muted">Mobil ini tidak punya Sun Roof.</p> : null}

          <Field id="pl-diskon" label="Diskon (%)" className="mt-5">
            <input
              id="pl-diskon"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              className={INPUT}
              placeholder="0"
              value={diskon === 0 ? '' : diskon}
              onChange={(e) => setDiskon(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
            />
          </Field>

          <dl className="m-0 mt-6 border-t border-ink/15 pt-4">
            <Row label="Sub total" value={rupiah(subtotal)} />
            <Row label="Diskon" value={`${diskon}% (${rupiah(diskonRupiah)})`} />
            <Row label="Total" value={rupiah(total)} total />
          </dl>

          <div className="mt-6 border-t border-line pt-5">
            <button type="button" onClick={resetForm} className={`${BTN_OUTLINE} mb-5`}>
              Reset
            </button>

            <Field id="pl-booking" label="Nomor booking (opsional)">
              <input
                id="pl-booking"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className={INPUT}
                placeholder="Contoh: BKG-202612-AB12"
                value={bookingNumber}
                onChange={(e) => setBookingNumber(e.target.value)}
              />
            </Field>

            {invoiceError ? <ErrorBox>{invoiceError}</ErrorBox> : null}

            {invoiceResult ? (
              <div role="status" className="mb-4 flex items-start gap-3 rounded-xl border border-line bg-alt px-4 py-3.5 text-sm leading-relaxed text-ink">
                <Check className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
                <p className="m-0">
                  {invoiceResult.booking ? (
                    <>
                      Harga kaca film masuk ke invoice draf <strong>{invoiceResult.nomor}</strong> ({rupiah(invoiceResult.total)}) untuk booking <strong>{invoiceResult.booking}</strong>
                      {invoiceResult.pelanggan ? ` atas nama ${invoiceResult.pelanggan}` : ''}. Lengkapi dan terbitkan di admin panel, menu Invoice.
                    </>
                  ) : (
                    <>
                      Invoice draf <strong>{invoiceResult.nomor}</strong> ({rupiah(invoiceResult.total)}) sudah dibuat di admin panel, menu Invoice. Lengkapi nama pelanggan dan plat di sana.
                    </>
                  )}
                </p>
              </div>
            ) : null}

            <button type="button" onClick={handleSendInvoice} disabled={sendingInvoice} className={`${BTN_PRIMARY} mt-4`}>
              {sendingInvoice ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : null}
              {sendingInvoice ? 'Mengirim…' : 'Kirim ke Admin Panel'}
            </button>
          </div>
        </>
      ) : null}
    </Shell>
  );
}

// ---- Gaya bersama ----
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const INPUT = `block h-12 w-full rounded-lg border border-ink/25 bg-white px-3.5 text-base text-ink placeholder:text-muted-2 focus:border-ink disabled:cursor-not-allowed disabled:bg-alt disabled:text-muted-2 ${FOCUS_RING}`;
const BTN_PRIMARY = `inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-accent px-6 text-base font-semibold text-white transition-colors [font:inherit] hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;
const BTN_OUTLINE = `inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border border-ink/25 bg-white px-6 text-base font-semibold text-ink transition-colors [font:inherit] hover:border-ink ${FOCUS_RING}`;

function Heading() {
  return (
    <div>
      <h1 className="m-0 text-2xl font-bold leading-tight tracking-[-0.02em] text-ink">Price List Kaca Film</h1>
    </div>
  );
}

function Field({ id, label, className = '', children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}

function ErrorBox({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="mb-4 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm leading-relaxed text-red-800">
      {children}
    </div>
  );
}

function Row({ label, value, total }: { label: string; value: string; total?: boolean }) {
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
function Combobox({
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

// Halaman alat internal tanpa header/footer situs: kartu tunggal di tengah, lebar mengikuti ponsel karena dipakai sales di lapangan.
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-alt px-4 pb-16 pt-6 sm:pt-12">
      <div className="mx-auto max-w-md rounded-xl border border-line bg-white p-5 sm:p-7">{children}</div>
    </main>
  );
}
