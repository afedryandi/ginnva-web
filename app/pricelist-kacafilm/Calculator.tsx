'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';

// Backend production (api.ginnva.id), sama seperti halaman lain di situs ini.
// Sebelumnya menunjuk ke server DEV (api-dev.ginnva.id), yang ikut mati saat server lama berhenti (2026-11-21).
const API_BASE = `${process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id'}/api/pricelist`;

const TOKEN_STORAGE_KEY = 'pricelist_kacafilm_token';

// Pilihan produk per posisi -- HARUS persis sama dengan nama Produk di
// tab "Harga" Google Sheets. Sesuaikan di sini kalau daftar berubah.
const PRODUCT_OPTIONS: Record<'depan' | 'samping' | 'belakang' | 'sunroof', string[]> = {
  depan: ['A70', 'H70', 'H30', 'H15'],
  samping: ['H70', 'H30', 'H15', 'H08'],
  belakang: ['H70', 'H30', 'H15', 'H08'],
  sunroof: ['A70', 'H30', 'H15', 'H08'],
};

type CarSqm = {
  sqmDepan: number;
  sqmSamping: number;
  sqmBelakang: number;
  sqmSunroof: number;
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

  // Data invoice (diisi sales sebelum mencetak). Nomor dan tanggal dibuat saat tombol Cetak ditekan.
  const [pelanggan, setPelanggan] = useState({ nama: '', telepon: '', plat: '', catatan: '' });
  const [invoiceMeta, setInvoiceMeta] = useState<{ nomor: string; tanggal: string } | null>(null);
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
        setBrands(brandList);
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
        if (!cancelled) setTipeList(list);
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
    setPelanggan({ nama: '', telepon: '', plat: '', catatan: '' });
    setInvoiceMeta(null);
    setInvoiceError(null);
  };

  // Baris invoice: satu per posisi kaca yang sudah dipilih produknya.
  const invoiceLines = (Object.keys(PRODUCT_OPTIONS) as Posisi[])
    .filter((posisi) => hargaPerPosisi[posisi] > 0)
    .map((posisi) => ({
      posisi,
      produk: produk[posisi],
      sqm: sqmFor(posisi),
      hargaPerSqm: hargaMap[produk[posisi]] || 0,
      jumlah: hargaPerPosisi[posisi],
    }));

  const handlePrintInvoice = () => {
    if (invoiceLines.length === 0) {
      setInvoiceError('Pilih mobil dan produk dulu sampai harga muncul.');
      return;
    }

    if (!pelanggan.nama.trim()) {
      setInvoiceError('Isi nama pelanggan dulu.');
      return;
    }

    setInvoiceError(null);

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');

    // Nomor ini penanda cetakan (tanggal dan jam), bukan nomor urut resmi yang tercatat di sistem.
    setInvoiceMeta({
      nomor: `INV-KF-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`,
      tanggal: now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    });

    // Beri waktu React menggambar lembar invoice sebelum dialog cetak dibuka.
    window.setTimeout(() => window.print(), 150);
  };

  // ---- Belum siap cek sesi (hindari flash tombol login) ----
  if (!authChecked) {
    return <Shell><p style={styles.muted}>Memuat…</p></Shell>;
  }

  // ---- Belum login ----
  if (!token) {
    return (
      <Shell>
        <h1 style={styles.h1}>PRICE LIST KACA FILM</h1>
        <form onSubmit={handleLoginSubmit}>
          <label style={styles.label}>Username</label>
          <input
            type="text"
            autoComplete="username"
            required
            style={styles.select}
            value={loginForm.username}
            onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))}
          />

          <label style={styles.label}>Password</label>
          <input
            type="password"
            autoComplete="current-password"
            required
            style={styles.select}
            value={loginForm.password}
            onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
          />

          <button type="submit" disabled={loggingIn} style={styles.loginButton}>
            {loggingIn ? 'Memproses…' : 'Login'}
          </button>
        </form>

        {authError && <div style={styles.error}>{authError}</div>}
      </Shell>
    );
  }

  return (
    <Shell
      printArea={
        invoiceMeta ? (
          <InvoiceSheet
            meta={invoiceMeta}
            pelanggan={pelanggan}
            merek={merek}
            tipe={tipe}
            lines={invoiceLines}
            subtotal={subtotal}
            diskon={diskon}
            diskonRupiah={diskonRupiah}
            total={total}
          />
        ) : null
      }
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h1 style={styles.h1}>PRICE LIST KACA FILM</h1>
        <button onClick={handleLogout} style={styles.linkButton}>Keluar</button>
      </div>

      {dataError && <div style={styles.error}>{dataError}</div>}
      {dataLoading && <p style={styles.muted}>Memuat data…</p>}

      {!dataLoading && (
        <>
          <label style={styles.label}>Merek Mobil</label>
          <Combobox
            value={merek}
            options={brands}
            placeholder="Ketik atau pilih merek"
            onChange={setMerek}
          />

          <label style={styles.label}>Tipe Mobil</label>
          <Combobox
            value={tipe}
            options={tipeList}
            disabled={!merek || tipeLoading}
            placeholder={tipeLoading ? 'Memuat…' : merek ? 'Ketik atau pilih tipe' : 'Pilih merek dulu'}
            onChange={setTipe}
          />

          {carLoading && <p style={styles.muted}>Memuat ukuran…</p>}

          {(Object.keys(PRODUCT_OPTIONS) as Posisi[]).map((posisi) => (
            <React.Fragment key={posisi}>
              <label style={styles.label}>{POSISI_LABEL[posisi]}</label>
              <div style={styles.row}>
                <select
                  style={styles.select}
                  value={produk[posisi]}
                  disabled={!carSqm || (posisi === 'sunroof' && noSunroof)}
                  onChange={(e) => setProduk((prev) => ({ ...prev, [posisi]: e.target.value }))}
                >
                  <option value="">Pilih produk</option>
                  {PRODUCT_OPTIONS[posisi].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <span style={{ ...styles.hargaPosisi, ...(hargaPerPosisi[posisi] > 0 ? styles.hargaPosisiFilled : {}) }}>
                  {rupiah(hargaPerPosisi[posisi])}
                </span>
              </div>
            </React.Fragment>
          ))}

          {noSunroof && <div style={styles.hint}>Mobil ini tidak punya Sun Roof.</div>}

          <label style={styles.label}>Diskon (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            style={styles.select}
            value={diskon}
            onChange={(e) => setDiskon(Number(e.target.value) || 0)}
          />

          <div style={styles.summary}>
            <Row label="Sub Total" value={rupiah(subtotal)} muted />
            <Row label="Diskon" value={`${diskon}% (${rupiah(diskonRupiah)})`} muted />
            <Row label="Total" value={rupiah(total)} total />
          </div>

          <div style={styles.invoiceBox}>
            <h2 style={styles.h2}>Invoice</h2>

            <label style={styles.label}>Nama Pelanggan</label>
            <input
              type="text"
              style={{ ...styles.select, fontSize: 16 }}
              value={pelanggan.nama}
              onChange={(e) => setPelanggan((prev) => ({ ...prev, nama: e.target.value }))}
            />

            <label style={styles.label}>No. HP (opsional)</label>
            <input
              type="tel"
              inputMode="tel"
              style={{ ...styles.select, fontSize: 16 }}
              value={pelanggan.telepon}
              onChange={(e) => setPelanggan((prev) => ({ ...prev, telepon: e.target.value }))}
            />

            <label style={styles.label}>Plat Nomor (opsional)</label>
            <input
              type="text"
              autoCapitalize="characters"
              style={{ ...styles.select, fontSize: 16 }}
              value={pelanggan.plat}
              onChange={(e) => setPelanggan((prev) => ({ ...prev, plat: e.target.value.toUpperCase() }))}
            />

            <label style={styles.label}>Catatan (opsional)</label>
            <textarea
              rows={2}
              style={{ ...styles.select, fontSize: 16, fontFamily: 'inherit' }}
              value={pelanggan.catatan}
              onChange={(e) => setPelanggan((prev) => ({ ...prev, catatan: e.target.value }))}
            />

            {invoiceError && <div style={styles.error}>{invoiceError}</div>}

            <button onClick={handlePrintInvoice} style={styles.loginButton}>Cetak Invoice</button>
          </div>

          <button onClick={resetForm} style={styles.resetButton}>Reset</button>
        </>
      )}
    </Shell>
  );
}

// Lembar invoice yang dicetak (tersembunyi di layar, satu-satunya yang tampil saat mencetak).
function InvoiceSheet({
  meta,
  pelanggan,
  merek,
  tipe,
  lines,
  subtotal,
  diskon,
  diskonRupiah,
  total,
}: {
  meta: { nomor: string; tanggal: string };
  pelanggan: { nama: string; telepon: string; plat: string; catatan: string };
  merek: string;
  tipe: string;
  lines: { posisi: Posisi; produk: string; sqm: number; hargaPerSqm: number; jumlah: number }[];
  subtotal: number;
  diskon: number;
  diskonRupiah: number;
  total: number;
}) {
  const sqmText = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
  const mobil = [merek, tipe].filter(Boolean).join(' ');

  return (
    <div className="invoice-print">
      <div className="inv-head">
        <div>
          <div className="inv-brand">GINNVA SHIELD INDONESIA</div>
          <div className="inv-sub">Kaca Film dan PPF</div>
        </div>
        <div className="inv-title">INVOICE</div>
      </div>

      <div className="inv-meta">
        <div>
          <div className="inv-label">Kepada</div>
          <div className="inv-strong">{pelanggan.nama}</div>
          {pelanggan.telepon && <div>{pelanggan.telepon}</div>}
        </div>
        <div className="inv-right">
          <div><span className="inv-label">No. Invoice</span> {meta.nomor}</div>
          <div><span className="inv-label">Tanggal</span> {meta.tanggal}</div>
        </div>
      </div>

      {(mobil || pelanggan.plat) && (
        <div className="inv-car">
          <span className="inv-label">Kendaraan</span> {mobil}{pelanggan.plat ? ` · ${pelanggan.plat}` : ''}
        </div>
      )}

      <table className="inv-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Keterangan</th>
            <th className="num">Luas (m²)</th>
            <th className="num">Harga/m²</th>
            <th className="num">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={l.posisi}>
              <td>{i + 1}</td>
              <td>Kaca Film {POSISI_LABEL[l.posisi]} — {l.produk}</td>
              <td className="num">{sqmText(l.sqm)}</td>
              <td className="num">{rupiah(l.hargaPerSqm)}</td>
              <td className="num">{rupiah(l.jumlah)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="inv-totals">
        <div><span>Sub Total</span><span>{rupiah(subtotal)}</span></div>
        {diskon > 0 && <div><span>Diskon {diskon}%</span><span>- {rupiah(diskonRupiah)}</span></div>}
        <div className="inv-total"><span>Total</span><span>{rupiah(total)}</span></div>
      </div>

      {pelanggan.catatan.trim() && (
        <div className="inv-note">
          <div className="inv-label">Catatan</div>
          <div>{pelanggan.catatan}</div>
        </div>
      )}

      <div className="inv-foot">Terima kasih telah mempercayakan kendaraan Anda kepada Ginnva.</div>
    </div>
  );
}

// Aturan cetak: sembunyikan seluruh halaman kalkulator, tampilkan hanya lembar invoice.
const PRINT_CSS = `
.invoice-print { display: none; }
@media print {
  @page { size: A4; margin: 16mm; }
  body { background: #fff !important; }
  .pl-screen { display: none !important; }
  .invoice-print { display: block !important; font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #111; font-size: 12.5px; line-height: 1.5; }
  .inv-head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #cc1042; padding-bottom: 10px; margin-bottom: 18px; }
  .inv-brand { font-size: 18px; font-weight: 800; letter-spacing: .02em; }
  .inv-sub { color: #6b7280; font-size: 11.5px; }
  .inv-title { font-size: 26px; font-weight: 800; color: #cc1042; letter-spacing: .06em; }
  .inv-meta { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 12px; }
  .inv-right { text-align: right; }
  .inv-label { color: #6b7280; font-size: 11px; margin-right: 6px; }
  .inv-strong { font-weight: 700; font-size: 14px; }
  .inv-car { margin-bottom: 14px; }
  .inv-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  .inv-table th { text-align: left; background: #f3f4f6; padding: 8px 10px; font-size: 11.5px; border-bottom: 1px solid #d1d5db; }
  .inv-table td { padding: 9px 10px; border-bottom: 1px solid #e5e7eb; }
  .inv-table .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .inv-totals { margin: 14px 0 0 auto; width: 55%; }
  .inv-totals > div { display: flex; justify-content: space-between; padding: 5px 10px; font-variant-numeric: tabular-nums; }
  .inv-total { border-top: 2px solid #111; margin-top: 4px; font-weight: 800; font-size: 15px; }
  .inv-note { margin-top: 20px; padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 6px; }
  .inv-foot { margin-top: 36px; text-align: center; color: #6b7280; font-size: 11.5px; }
}
`;

function Row({ label, value, muted, total }: { label: string; value: string; muted?: boolean; total?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '7px 0',
        color: muted ? '#6b7280' : '#1f2937',
        fontWeight: total ? 700 : 400,
        fontSize: total ? 15 : 13.5,
        borderTop: total ? '2px solid #1f2937' : 'none',
        marginTop: total ? 4 : 0,
        paddingTop: total ? 10 : 7,
      }}
    >
      <span>{label}</span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}

// Combobox (input ketik-cari + dropdown) menggantikan <input list=datalist> --
// datalist di iOS Safari tidak menampilkan panah/daftar saat diketuk (cuma
// saran sempit setelah mengetik), jadi merek/tipe tidak kelihatan bisa
// dipilih. Ini tampil seperti <select> (panah, daftar tap-able) tapi tetap
// bisa difilter dengan mengetik. Font input 16px supaya iOS tidak auto-zoom.
function Combobox({
  value,
  options,
  onChange,
  placeholder,
  disabled,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = React.useRef<HTMLDivElement>(null);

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

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <input
        type="text"
        style={{ ...styles.select, fontSize: 16, paddingRight: 34, opacity: disabled ? 0.6 : 1 }}
        value={open ? query : value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        onFocus={() => { setQuery(''); setOpen(true); }}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
      />
      <span
        aria-hidden
        style={{
          position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
          pointerEvents: 'none', color: '#6b7280', fontSize: 12,
        }}
      >
        ▼
      </span>
      {open && !disabled && (
        <ul
          style={{
            position: 'absolute', zIndex: 20, left: 0, right: 0, top: '100%', marginTop: 4,
            maxHeight: 240, overflowY: 'auto', background: '#fff', border: '1px solid #d1d5db',
            borderRadius: 8, boxShadow: '0 4px 14px rgba(0,0,0,.12)', padding: 0, listStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {filtered.length === 0 && (
            <li style={{ padding: '10px 12px', fontSize: 14, color: '#6b7280' }}>Tidak ditemukan</li>
          )}
          {filtered.map((o) => (
            <li
              key={o}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(o);
                setOpen(false);
              }}
              style={{
                padding: '11px 12px', fontSize: 15, cursor: 'pointer',
                background: o === value ? '#f0fdf4' : '#fff',
                color: '#1f2937', borderBottom: '1px solid #f3f4f6',
              }}
            >
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Shell({ children, printArea }: { children: React.ReactNode; printArea?: React.ReactNode }) {
  return (
    <main style={styles.body}>
      <style>{PRINT_CSS}</style>
      <div className="pl-screen" style={styles.card}>{children}</div>
      {printArea}
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  body: {
    fontFamily: '-apple-system, "Segoe UI", Roboto, sans-serif',
    background: '#f3f4f6',
    minHeight: '100vh',
    margin: 0,
    padding: '20px 14px 60px',
  },
  card: {
    maxWidth: 460,
    margin: '0 auto',
    background: '#fff',
    borderRadius: 14,
    padding: '22px 20px',
    boxShadow: '0 1px 3px rgba(0,0,0,.08)',
  },
  h1: {
    fontSize: 18,
    margin: '0 0 6px',
    color: '#16a34a',
    letterSpacing: '.02em',
  },
  h2: { fontSize: 15, margin: '0 0 2px', color: '#1f2937' },
  invoiceBox: { marginTop: 22, paddingTop: 14, borderTop: '1px solid #e5e7eb' },
  muted: { fontSize: 13.5, color: '#6b7280' },
  label: {
    display: 'block',
    fontSize: 12.5,
    fontWeight: 600,
    color: '#4b5563',
    margin: '14px 0 5px',
  },
  select: {
    width: '100%',
    padding: '9px 10px',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    fontSize: 14,
    background: '#fff',
    color: '#1f2937',
  },
  row: { display: 'flex', gap: 10, alignItems: 'center' },
  hargaPosisi: {
    flex: '0 0 auto',
    minWidth: 108,
    textAlign: 'right',
    fontSize: 13.5,
    fontVariantNumeric: 'tabular-nums',
    color: '#6b7280',
  },
  hargaPosisiFilled: { color: '#1f2937', fontWeight: 600 },
  hint: { fontSize: 12, color: '#9ca3af', marginTop: 6 },
  summary: { marginTop: 22, paddingTop: 14, borderTop: '1px solid #e5e7eb' },
  resetButton: {
    width: '100%',
    marginTop: 20,
    padding: 12,
    background: '#6b7280',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
  loginButton: {
    width: '100%',
    marginTop: 20,
    padding: 12,
    background: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
  linkButton: {
    background: 'none',
    border: 'none',
    color: '#6b7280',
    fontSize: 13,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  error: {
    background: '#fef2f2',
    color: '#991b1b',
    padding: '10px 12px',
    borderRadius: 8,
    fontSize: 13,
    marginTop: 14,
  },
};
