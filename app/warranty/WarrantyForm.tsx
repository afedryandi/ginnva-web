'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, Info, Loader2, Search, ShieldCheck } from 'lucide-react';

interface WarrantyData {
  id: number;
  warranty_code: string;
  customer_name: string;
  phone_number?: string;
  car_plate: string;
  car_type: string;
  product_series: string;
  product_category: string | null;
  vin: string | null;
  installation_position: string | null;
  installation_position_detail: string | null;
  installation_date: string;
  expiry_date: string;
  dealer_name: string;
  status: string;
  // 'pending_review' | 'approved' | 'rejected' -- cuma 'approved' yang
  // sertifikat PDF-nya boleh diunduh (WarrantyController::download()).
  // Field ini sebelumnya juga tidak ada di interface & tidak pernah
  // dicek -- tombol unduh tetap tampil aktif untuk garansi yang belum
  // di-approve, diklik langsung buka tab baru berisi JSON error mentah
  // ke customer. Ditemukan lewat testing manual 2026-08-31.
  review_status: string;
  // true kalau match lewat nomor telepon (WarrantyController::check())
  // -- warranty_code & sebagian data SENGAJA disamarkan (bukan kode
  // asli), jadi tidak bisa dipakai untuk unduh sertifikat. Field ini
  // sebelumnya tidak ada di interface & tidak pernah dicek sama sekali
  // di halaman ini -- tombol unduh tetap tampil aktif dan memakai teks
  // placeholder masking ("GNV-••••• hubungi toko...") sebagai kode
  // asli, dikirim ke endpoint download & gagal dengan respons JSON
  // mentah. Ditemukan lewat testing manual 2026-08-31.
  masked?: boolean;
}

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Satu baris data pada kartu hasil: label kecil di atas, isi di bawah.
function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`border-b border-line py-4 ${className}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="m-0 mt-1 text-base font-semibold text-ink">{children}</dd>
    </div>
  );
}

// Kotak pemberitahuan netral dengan ikon, dipakai untuk hasil yang disamarkan dan garansi yang belum disetujui.
function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-alt px-4 py-3.5 text-sm leading-relaxed text-ink/85">
      <Info className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.8} aria-hidden="true" />
      <p className="m-0">{children}</p>
    </div>
  );
}

// 1 mobil bisa punya LEBIH DARI 1 garansi (mis. PPF + Window Film
// terdaftar terpisah, plat/VIN/nomor HP-nya identik) -- WarrantyController
// ::check() SEKARANG selalu return array (bisa >1 baris), bukan lagi 1
// object tunggal. Sebelumnya cek pakai plat/VIN/HP cuma menampilkan
// garansi PERTAMA yang ketemu di DB, garansi satunya tidak pernah
// terlihat sama sekali dari pencarian itu. Ditemukan & diperbaiki
// 2026-08-31.
function WarrantyResultCard({ warranty, baseUrl }: { warranty: WarrantyData; baseUrl: string }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const handleDownloadPDF = async () => {
    // SEBELUMNYA window.open() langsung ke URL API mentah -- kalau
    // gagal (belum approved/tidak ditemukan), browser cuma menampilkan
    // JSON error mentah ke customer, bukan pesan yang manusiawi. Fetch
    // dulu di sini supaya kegagalan bisa ditangkap & ditampilkan
    // sebagai pesan biasa, PDF cuma dibuka kalau responsnya benar file.
    // Sama pola dengan mobile app (app/warranty/check.tsx).
    setDownloading(true);
    setDownloadError(null);

    try {
      const response = await fetch(`${baseUrl}/api/warranty/download/${warranty.warranty_code}`);

      if (!response.ok) {
        let message = 'Sertifikat garansi ini belum bisa diunduh.';
        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          // Respons bukan JSON (mis. HTML 404 bawaan server) -- pakai pesan default.
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `E-Warranty-Ginnva-${warranty.warranty_code}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError((err instanceof Error ? err.message : '') || 'Gagal mengunduh sertifikat. Periksa koneksi internet Anda.');
    } finally {
      setDownloading(false);
    }
  };

  const productLabel = warranty.product_category === 'ppf'
    ? 'PPF (Paint Protection Film)'
    : warranty.product_category === 'window_film'
      ? 'Window Film'
      : null;

  return (
    <article className="rounded-xl border border-line bg-white p-6 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-ink pb-5">
        <div className="min-w-0">
          <p className="m-0 text-sm text-muted">Nomor sertifikat{productLabel ? ` · ${productLabel}` : ''}</p>
          <h3 className="m-0 mt-1 break-all text-2xl font-bold tracking-[-0.01em] text-ink">{warranty.warranty_code}</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-alt px-3 py-1.5 text-sm font-medium text-ink">
          <ShieldCheck className="size-4 text-accent" strokeWidth={1.8} aria-hidden="true" />
          {warranty.status || 'Terjamin sistem'}
        </span>
      </header>

      <dl className="m-0 grid sm:grid-cols-2 sm:gap-x-8">
        <Field label="Nama pemilik" className="sm:col-span-2">{warranty.customer_name}</Field>
        <Field label="Produk terpasang" className="sm:col-span-2">{warranty.product_series}</Field>
        <Field label="Kendaraan">
          {warranty.car_type} ({warranty.car_plate})
        </Field>
        {warranty.vin ? <Field label="VIN (nomor rangka)">{warranty.vin}</Field> : null}
        {warranty.product_category === 'ppf' && warranty.installation_position ? (
          <Field label="Posisi pemasangan">
            {warranty.installation_position === 'full_body' ? 'Seluruh bodi' : 'Parsial'}
            {warranty.installation_position === 'partial' && warranty.installation_position_detail ? ` (${warranty.installation_position_detail})` : ''}
          </Field>
        ) : null}
        <Field label="Dealer pelaksana">{warranty.dealer_name}</Field>
        <Field label="Tanggal pemasangan">{formatDate(warranty.installation_date)}</Field>
        <Field label="Masa berlaku garansi sampai">{formatDate(warranty.expiry_date)}</Field>
      </dl>

      {/* Tombol Unduh PDF -- disembunyikan kalau hasil masking (match
          lewat nomor telepon, warranty_code cuma teks placeholder) ATAU
          garansinya belum approved (belum sah diunduh, lihat
          WarrantyController::download()). */}
      {warranty.masked ? (
        <Notice>
          Hasil pencarian lewat nomor telepon disamarkan sebagian demi keamanan data. Untuk melihat data lengkap dan mengunduh sertifikat, cari dengan
          nomor E-Warranty, plat nomor, atau VIN yang tertera di kendaraan atau sertifikat.
        </Notice>
      ) : warranty.review_status !== 'approved' ? (
        <Notice>
          {warranty.review_status === 'rejected'
            ? 'Pendaftaran garansi ini ditolak admin. Hubungi dealer pemasangan untuk info lebih lanjut.'
            : 'Garansi ini sedang diverifikasi admin. Sertifikat PDF tersedia setelah disetujui.'}
        </Notice>
      ) : (
        <div className="mt-6">
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={downloading}
            className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-accent px-7 text-base font-semibold text-white transition-colors [font:inherit] hover:bg-accent/90 disabled:cursor-wait disabled:opacity-70 ${FOCUS_RING}`}
          >
            {downloading ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : <Download className="size-5" strokeWidth={1.8} aria-hidden="true" />}
            {downloading ? 'Mengunduh…' : 'Unduh sertifikat PDF'}
          </button>
          {downloadError ? (
            <p role="alert" className="m-0 mt-3 text-sm text-red-700">
              {downloadError}
            </p>
          ) : null}
        </div>
      )}
    </article>
  );
}

export default function WarrantyForm() {
  // Baca query param ?code= dari URL — ini dipakai saat customer scan QR
  // fisik di stiker pemasangan (QR berisi link ke halaman ini dengan
  // kode terlampir), supaya kode otomatis terisi & langsung dicari,
  // bukan customer harus ketik ulang manual.
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get('code');

  const [searchQuery, setSearchQuery] = useState(codeFromUrl || '');
  // SEBELUMNYA state tunggal WarrantyData | null -- 1 mobil bisa punya
  // >1 garansi (PPF + Window Film terpisah), jadi sekarang array.
  const [results, setResults] = useState<WarrantyData[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Jalur pemanggilan API
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id';

  const runSearch = useCallback(
    async (rawCode: string) => {
      const trimmed = rawCode.trim();
      if (!trimmed) return;

      setLoading(true);
      setError(null);
      setResults(null);
      setHasSearched(true);

      try {
        const response = await fetch(`${baseUrl}/api/warranty/check?code=${encodeURIComponent(trimmed)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Kode garansi tidak terdaftar atau tidak valid.');
        }

        // API selalu return array sekarang (bisa >1 garansi untuk 1
        // mobil) -- fallback ke array kosong kalau bentuknya tidak
        // sesuai dugaan, supaya tidak crash render.
        if (data && data.success && Array.isArray(data.data) && data.data.length > 0) {
          setResults(data.data);
        } else {
          throw new Error('Format data yang diterima dari server tidak sesuai.');
        }
      } catch (err) {
        setError((err instanceof Error ? err.message : '') || 'Terjadi kesalahan koneksi saat menghubungi server.');
      } finally {
        setLoading(false);
      }
    },
    [baseUrl]
  );

  // Auto-cari begitu halaman dibuka kalau ada ?code= di URL (hasil scan
  // QR). Hanya jalan sekali saat mount / saat nilai query param berubah.
  useEffect(() => {
    if (codeFromUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- auto-cari dari ?code= (hasil scan QR)
      runSearch(codeFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeFromUrl]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(searchQuery);
  };

  return (
    <section className="bg-white py-16 sm:py-24" aria-label="Cek garansi">
      <div className="mx-auto w-full max-w-2xl px-5 sm:px-8">
        {/* Formulir Input */}
        <form onSubmit={handleSearch}>
          <h2 className="m-0 text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">Periksa kartu garansi</h2>
          <p className="m-0 mt-3 text-base leading-relaxed text-muted sm:text-lg">
            Masukkan nomor E-Warranty yang Anda terima dari dealer resmi Ginnva saat pemasangan. Anda juga bisa mencari dengan plat nomor atau VIN kendaraan.
          </p>

          <label htmlFor="warranty-code" className="mt-8 block text-sm font-medium text-ink">
            Nomor E-Warranty, plat nomor, atau VIN
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            <input
              id="warranty-code"
              type="text"
              name="warranty_code"
              autoComplete="off"
              spellCheck={false}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Contoh: GNV-XXXX-XXXX"
              required
              className={`h-12 min-w-0 flex-[1_1_220px] rounded-lg border border-ink/25 bg-white px-4 text-base text-ink placeholder:text-muted-2 focus:border-ink ${FOCUS_RING}`}
            />
            <button
              type="submit"
              disabled={loading}
              className={`inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-accent px-7 text-base font-semibold text-white transition-colors [font:inherit] hover:bg-accent/90 disabled:cursor-wait disabled:opacity-70 ${FOCUS_RING}`}
            >
              {loading ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : <Search className="size-5" strokeWidth={1.8} aria-hidden="true" />}
              {loading ? 'Mencari…' : 'Cari garansi'}
            </button>
          </div>
        </form>

        {/* Area Output Berdasarkan State */}
        <div className="mt-10" aria-live="polite">
          {/* STATE 1: LOADING */}
          {loading ? (
            <p role="status" className="m-0 flex items-center justify-center gap-3 py-10 text-base text-muted">
              <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" />
              Mengecek data di server E-Warranty…
            </p>
          ) : null}

          {/* STATE 2: ERROR (GAGAL) */}
          {hasSearched && !loading && error ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">
              <p className="m-0 font-semibold">Garansi tidak ditemukan</p>
              <p className="m-0 mt-1 text-sm">{error}</p>
            </div>
          ) : null}

          {/* STATE 3: SUKSES -- 1 atau lebih garansi ditemukan (mis. 1
              mobil terdaftar PPF & Window Film terpisah). */}
          {hasSearched && !loading && !error && results ? (
            <div className="flex flex-col gap-5">
              {results.length > 1 ? <p className="m-0 text-sm font-medium text-muted">Ditemukan {results.length} garansi terdaftar untuk kendaraan ini.</p> : null}
              {results.map((warranty) => (
                <WarrantyResultCard key={warranty.id} warranty={warranty} baseUrl={baseUrl} />
              ))}
            </div>
          ) : null}

          {/* Kondisi Default Sebelum Melakukan Pencarian */}
          {!hasSearched ? (
            <p className="m-0 rounded-xl border border-dashed border-ink/25 px-6 py-8 text-center text-base text-muted">
              Hasil pencarian akan tampil di sini, lengkap dengan data pemilik, produk terpasang, dan masa berlaku garansi.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
