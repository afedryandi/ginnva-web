'use client';

import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { API_BASE, apiFetch, rupiah, Field, ErrorBox, Row, Combobox, INPUT, BTN_PRIMARY, BTN_OUTLINE } from './ui';

type PpfData = {
  sizes: { key: string; label: string }[];
  products: { id: number; name: string; prices: Record<string, number | null> }[];
  // Opsional: API versi lama belum mengirimnya, dan pilihan Per Part tidak ditampilkan.
  parts?: { key: string; name: string; percent: number }[];
  part_multiplier?: number;
};

type Vehicle = { brand: string; model: string; variant: string | null; size_category: string | null };

const vehicleName = (v: Vehicle) => (v.variant ? `${v.model} ${v.variant}` : v.model);

export default function Ppf({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [data, setData] = useState<PpfData | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);

  const [merek, setMerek] = useState('');
  const [tipe, setTipe] = useState('');
  const [ukuran, setUkuran] = useState('');
  const [produkId, setProdukId] = useState('');
  const [perPart, setPerPart] = useState(false);
  const [dipilih, setDipilih] = useState<string[]>([]);
  const [diskon, setDiskon] = useState(0);
  const [bookingNumber, setBookingNumber] = useState('');

  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ nomor: string; total: number; booking?: string; pelanggan?: string } | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiFetch<PpfData>('/ppf', token)
      .then((ppf) => { if (!cancelled) setData(ppf); })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        if (err.status === 401) { onExpired(); return; }
        setDataError(err.message);
      });

    // Daftar kendaraan sistem (berbeda dari data ukuran kaca): dipakai mengisi ukuran otomatis. Ukuran hanya datang dari sini.
    fetch(`${API_BASE.replace(/\/pricelist$/, '')}/vehicles/catalog`)
      .then((res) => res.json())
      .then((body) => {
        if (cancelled) return;
        if (!body?.success) throw new Error('catalog');
        setVehicles(body.data.vehicles);
      })
      .catch(() => { if (!cancelled) setDataError('Daftar kendaraan tidak bisa dimuat. Muat ulang halaman ini.'); });

    return () => { cancelled = true; };
  }, [token, onExpired]);

  const brands = [...new Set(vehicles.map((v) => v.brand))];
  const models = vehicles.filter((v) => v.brand === merek);
  const modelNames = [...new Set(models.map(vehicleName))];

  const pilihMerek = (value: string) => {
    setMerek(value);
    setTipe('');
    setUkuran('');
    setDipilih([]);
  };

  const pilihTipe = (value: string) => {
    setTipe(value);
    setDipilih([]);
    const size = models.find((v) => vehicleName(v) === value)?.size_category;
    setUkuran(size && data?.sizes.some((s) => s.key === size) ? size : '');
  };

  const tanpaUkuran = tipe !== '' && ukuran === '';
  const produk = data?.products.find((p) => String(p.id) === produkId);
  const hargaFull = produk && ukuran ? produk.prices[ukuran] ?? 0 : 0;
  // Rumus yang sama dengan server (server tetap menghitung ulang saat invoice dibuat). Total semua part memang boleh melebihi Full Body.
  const daftarPart = (data?.parts ?? []).map((p) => ({ ...p, harga: Math.round((hargaFull * (data?.part_multiplier ?? 0) * p.percent) / 100) }));
  const harga = perPart ? daftarPart.filter((p) => dipilih.includes(p.key)).reduce((jumlah, p) => jumlah + p.harga, 0) : hargaFull;
  const diskonRupiah = Math.round((harga * diskon) / 100);
  const total = harga - diskonRupiah;

  const pilihPemasangan = (part: boolean) => {
    setPerPart(part);
    setDipilih([]);
  };

  const centang = (key: string) => setDipilih((lama) => (lama.includes(key) ? lama.filter((k) => k !== key) : [...lama, key]));

  const reset = () => {
    setMerek('');
    setTipe('');
    setUkuran('');
    setProdukId('');
    setPerPart(false);
    setDipilih([]);
    setDiskon(0);
    setBookingNumber('');
    setResult(null);
    setSendError(null);
  };

  const kirim = async () => {
    if (sending) return;

    if (harga <= 0) {
      setSendError(perPart ? 'Pilih mobil, produk, dan minimal satu part sampai harga muncul.' : 'Pilih mobil dan produk dulu sampai harga muncul.');
      return;
    }

    setSending(true);
    setSendError(null);
    setResult(null);

    try {
      const res = await apiFetch<{ invoice_number: string; total: number; booking_number?: string; customer_name?: string }>('/invoice-ppf', token, {
        method: 'POST',
        body: JSON.stringify({
          film_product_id: Number(produkId),
          vehicle_size: ukuran,
          parts: perPart ? dipilih : undefined,
          brand: tipe ? merek : undefined,
          tipe: tipe || undefined,
          diskon,
          booking_number: bookingNumber.trim() || undefined,
        }),
      });
      setResult({ nomor: res.invoice_number, total: res.total, booking: res.booking_number, pelanggan: res.customer_name });
    } catch (err) {
      const e = err as Error & { status?: number };

      if (e.status === 401) onExpired();
      else setSendError(e.message);
    } finally {
      setSending(false);
    }
  };

  if (dataError) return <ErrorBox>{dataError}</ErrorBox>;
  if (!data) return <p role="status" className="m-0 mt-6 text-base text-muted">Memuat data…</p>;

  return (
    <>
      <div className="mt-6 grid gap-4">
        <Field id="ppf-merek" label="Merek mobil">
          <Combobox id="ppf-merek" value={merek} options={brands} placeholder="Ketik atau pilih merek" onChange={pilihMerek} />
        </Field>
        <Field id="ppf-tipe" label="Tipe mobil">
          <Combobox id="ppf-tipe" value={tipe} options={modelNames} disabled={!merek} placeholder={merek ? 'Ketik atau pilih tipe' : 'Pilih merek dulu'} onChange={pilihTipe} />
        </Field>
        <Field id="ppf-produk" label="Produk PPF">
          <select id="ppf-produk" className={INPUT} value={produkId} onChange={(e) => setProdukId(e.target.value)}>
            <option value="">Pilih produk</option>
            {data.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
      </div>

      {data.parts?.length ? (
        <fieldset className="m-0 mt-5 border-0 p-0">
          <legend className="mb-2 p-0 text-sm font-medium text-ink">Pemasangan</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {[false, true].map((part) => (
              <label key={String(part)} className="flex min-h-11 cursor-pointer items-center gap-2 text-base text-ink">
                <input type="radio" name="ppf-pemasangan" className="size-5 accent-accent" checked={perPart === part} onChange={() => pilihPemasangan(part)} />
                {part ? 'Per Part' : 'Full Body'}
              </label>
            ))}
          </div>

          {perPart ? (
            <ul className="m-0 mt-2 list-none divide-y divide-line border-y border-line p-0">
              {daftarPart.map((p) => (
                <li key={p.key}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-base text-ink">
                    <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={dipilih.includes(p.key)} onChange={() => centang(p.key)} />
                    <span className="flex-1">{p.name}</span>
                    <span className="shrink-0 tabular-nums">{p.harga > 0 ? rupiah(p.harga) : '-'}</span>
                  </label>
                </li>
              ))}
            </ul>
          ) : null}
        </fieldset>
      ) : null}

      {tanpaUkuran ? <p className="m-0 mt-3 text-sm text-muted">Ukuran mobil ini belum diisi. Lengkapi di admin panel, menu Kendaraan.</p> : null}
      {produk && ukuran && !produk.prices[ukuran] ? <p className="m-0 mt-3 text-sm text-muted">Harga untuk ukuran ini belum diisi.</p> : null}

      <Field id="ppf-diskon" label="Diskon (%)" className="mt-5">
        <input id="ppf-diskon" type="number" inputMode="decimal" min={0} max={100} className={INPUT} placeholder="0" value={diskon === 0 ? '' : diskon}
          onChange={(e) => setDiskon(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} />
      </Field>

      {/* Hanya keterangan: ukuran mengikuti tipe mobil di daftar kendaraan, jadi harga tidak bisa diturunkan dengan memilih ukuran lain. */}
      <p className="m-0 mt-4 text-sm font-medium text-ink">
        Ukuran mobil: <span className="font-bold">{ukuran || '-'}</span>
      </p>

      <dl className="m-0 mt-6 border-t border-ink/15 pt-4">
        <Row label="Sub total" value={rupiah(harga)} />
        <Row label="Diskon" value={`${diskon}% (${rupiah(diskonRupiah)})`} />
        <Row label="Total" value={rupiah(total)} total />
      </dl>

      <div className="mt-6 border-t border-line pt-5">
        <button type="button" onClick={reset} className={`${BTN_OUTLINE} mb-5`}>Reset</button>

        <Field id="ppf-booking" label="Nomor booking (opsional)">
          <input id="ppf-booking" type="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} className={INPUT} placeholder="Contoh: BKG-202612-AB12" value={bookingNumber}
            onChange={(e) => setBookingNumber(e.target.value)} />
        </Field>

        {sendError ? <ErrorBox>{sendError}</ErrorBox> : null}

        {result ? (
          <div role="status" className="mb-4 mt-4 flex items-start gap-3 rounded-xl border border-line bg-alt px-4 py-3.5 text-sm leading-relaxed text-ink">
            <Check className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
            <p className="m-0">
              {result.booking ? (
                <>Harga PPF masuk ke invoice draf <strong>{result.nomor}</strong> ({rupiah(result.total)}) untuk booking <strong>{result.booking}</strong>{result.pelanggan ? ` atas nama ${result.pelanggan}` : ''}. Lengkapi dan terbitkan di admin panel, menu Invoice.</>
              ) : (
                <>Invoice draf <strong>{result.nomor}</strong> ({rupiah(result.total)}) sudah dibuat di admin panel, menu Invoice. Lengkapi nama pelanggan dan plat di sana.</>
              )}
            </p>
          </div>
        ) : null}

        <button type="button" onClick={kirim} disabled={sending} className={`${BTN_PRIMARY} mt-4`}>
          {sending ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : null}
          {sending ? 'Mengirim…' : 'Kirim ke Admin Panel'}
        </button>
      </div>
    </>
  );
}
