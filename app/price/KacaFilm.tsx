'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { apiFetch, rupiah, Field, ErrorBox, Row, Combobox, INPUT, BTN_PRIMARY, BTN_OUTLINE } from './ui';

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

export default function KacaFilm({ token, onExpired }: { token: string; onExpired: () => void }) {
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

  // ---- Muat data awal (merek + harga) begitu sudah login ----
  useEffect(() => {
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
          onExpired();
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
  }, [token, onExpired]);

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
    if (!merek || !brands.includes(merek)) return;

    let cancelled = false;
    setTipeLoading(true);

    apiFetch<string[]>(`/models?brand=${encodeURIComponent(merek)}`, token)
      .then((list) => {
        if (!cancelled) setTipeList(list.map(String));
      })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        if (err.status === 401) {
          onExpired();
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
  }, [merek, token, onExpired, brands]);

  // ---- Muat SQM mobil begitu tipe berganti ----
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi dengan localStorage / fetch / reset pilihan turunan
    setCarSqm(null);
    setProduk({ depan: '', samping: '', belakang: '', sunroof: '' });

    if (!merek || !tipe || !tipeList.includes(tipe)) return;

    let cancelled = false;
    setCarLoading(true);

    apiFetch<CarSqm>(`/car?brand=${encodeURIComponent(merek)}&tipe=${encodeURIComponent(tipe)}`, token)
      .then((sqm) => {
        if (!cancelled) setCarSqm(sqm);
      })
      .catch((err: Error & { status?: number }) => {
        if (cancelled) return;
        if (err.status === 401) {
          onExpired();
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
  }, [merek, tipe, token, onExpired, tipeList]);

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
    if (sendingInvoice) return;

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
        onExpired();
      } else {
        setInvoiceError(e.message);
      }
    } finally {
      setSendingInvoice(false);
    }
  };

  return (
    <>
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
    </>
  );
}
