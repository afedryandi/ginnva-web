'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ArrowRight, Check, Loader2, X } from 'lucide-react';
import { GINNVA_PRODUCTS, ProductItem } from '@/config/site';
import { getAttribution, trackEvent } from '@/lib/tracking';
import ModalBehavior from '@/components/shared/ModalBehavior';
import Reveal from '@/components/motion/Reveal';

// ------------------------------------------------------------------
// Tipe data dari backend (GET /api/quotation/options)
// ------------------------------------------------------------------
interface VehicleOption {
  id: number;
  brand: string;
  model: string;
  variant: string | null;
}

interface FilmProductOption {
  id: number;
  name: string;
  product_type: 'window_film' | 'ppf' | 'color_change';
  position: 'front' | 'side_rear' | null;
}

// SEBELUMNYA dropdown cuma render p.name mentah -- kalau admin kebetulan
// kasih Nama Produk yang SAMA PERSIS untuk Kaca Depan & Kaca Samping/
// Belakang (dua baris terpisah selalu, tidak ada larangan nama sama),
// keduanya tampil identik di dropdown, customer tidak bisa bedakan mana
// yang mana. Produk lain "aman" cuma karena admin kebetulan disiplin
// ketik manual "(Depan)"/"(Samping/Belakang)" di nama -- bukan jaminan
// sistematis. Tambahkan label posisi otomatis dari field position kalau
// belum ada di nama produknya. Ditemukan lewat testing manual 2026-09-01.
// Ketebalan PPF (mil) dari tabel spesifikasi di app/ppf/page.tsx; mikron
// = mil x 25.4 (konversi, bukan angka datasheet terpisah).
const PPF_THICKNESS: { match: RegExp; label: string }[] = [
  { match: /M8-M/i, label: '7.5 mil / ±190 µm' },
  { match: /M10/i, label: '8.8 mil / ±224 µm' },
  { match: /H10/i, label: '7.8 mil / ±198 µm' },
  { match: /EV7/i, label: '7.5 mil / ±190 µm' },
];

function productOptionLabel(p: FilmProductOption): string {
  if (p.product_type === 'ppf') {
    const t = PPF_THICKNESS.find((x) => x.match.test(p.name));
    return t ? `${p.name} — ${t.label}` : p.name;
  }
  if (p.product_type !== 'window_film' || !p.position) return p.name;

  const positionLabel = p.position === 'front' ? 'Kaca Depan' : 'Kaca Samping & Belakang';
  // Kalau admin SUDAH sebut posisinya manual di nama (mis. "(Depan)"),
  // jangan tempel dobel -- cek longgar lewat kata kuncinya.
  const alreadyLabeled = /depan|samping|belakang/i.test(p.name);
  return alreadyLabeled ? p.name : `${p.name} (${positionLabel})`;
}

interface QuotationOptions {
  brands: string[];
  vehicles: VehicleOption[];
  products: FilmProductOption[];
}

// ------------------------------------------------------------------
// Produk yang sudah dijual (punya flow quotation lengkap dengan
// pilihan mobil & varian film) vs. yang belum dijual (cuma availability
// inquiry). id mengacu pada GINNVA_PRODUCTS.id di config/site.ts.
// ------------------------------------------------------------------
const AVAILABLE_PRODUCT_IDS = ['1', '2']; // Film Kaca Mobil, Film Pelindung Cat

// Pemetaan dari GINNVA_PRODUCTS.id -> product_type di backend Laravel,
// dipakai untuk memfilter dropdown varian produk sesuai kartu yang diklik.
const PRODUCT_ID_TO_TYPE: Record<string, FilmProductOption['product_type']> = {
  '1': 'window_film',
  '2': 'ppf',
};

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ------------------------------------------------------------------
// Gaya bersama formulir
// ------------------------------------------------------------------
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const CONTROL = `block w-full rounded-lg border border-ink/25 bg-white px-4 text-base text-ink placeholder:text-muted-2 focus:border-ink disabled:cursor-not-allowed disabled:bg-alt disabled:text-muted-2 ${FOCUS_RING}`;
const INPUT = `${CONTROL} h-12`;
const TEXTAREA = `${CONTROL} min-h-24 resize-y py-3 leading-relaxed`;
const BTN_PRIMARY = `inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-accent px-7 text-base font-semibold text-white transition-colors [font:inherit] hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

function Field({ id, label, hint, className = '', children }: { id: string; label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        {label}
        {hint ? <span className="font-normal text-muted"> ({hint})</span> : null}
      </label>
      {children}
    </div>
  );
}

function ErrorBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-800">
      <p className="m-0 text-sm font-semibold">{title}</p>
      <div className="mt-1 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

function SuccessPanel({ title, onDone, children }: { title: string; onDone: () => void; children: React.ReactNode }) {
  return (
    <div className="text-center">
      <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full border border-line bg-alt text-accent">
        <Check className="size-6" strokeWidth={2} aria-hidden="true" />
      </span>
      <h3 id="quote-modal-title" className="m-0 mt-4 text-2xl font-bold tracking-[-0.01em] text-ink">
        {title}
      </h3>
      <p className="m-0 mt-3 text-base leading-relaxed text-muted">{children}</p>
      <button type="button" onClick={onDone} className={`${BTN_PRIMARY} mt-8`}>
        Tutup
      </button>
    </div>
  );
}

export default function QuoteForm() {
  const [selected, setSelected] = useState<ProductItem | null>(null);
  const [options, setOptions] = useState<QuotationOptions | null>(null);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isAvailable = selected ? AVAILABLE_PRODUCT_IDS.includes(selected.id) : false;

  const retryLoadOptions = () => {
    setOptionsError(null);
    setRetryCount((c) => c + 1);
  };

  // Ambil data dropdown (vehicles & products) hanya saat dibutuhkan,
  // yaitu ketika customer memilih produk yang sudah dijual.
  useEffect(() => {
    if (!selected || !isAvailable || options) return; // `options` is null on retry since we never set it on error

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- penanda loading untuk fetch opsi
    setOptionsLoading(true);
    setOptionsError(null);

    fetch(`${baseUrl}/api/quotation/options`, {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Gagal memuat data formulir.');
        }
        if (!cancelled) setOptions(json.data as QuotationOptions);
      })
      .catch((err: Error) => {
        if (!cancelled) setOptionsError(err.message || 'Terjadi kesalahan koneksi ke server.');
      })
      .finally(() => {
        if (!cancelled) setOptionsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, isAvailable, retryCount]);

  // Selama formulir terbuka, halaman di belakangnya dikunci dan Lenis dihentikan supaya gulir hanya terjadi di dalam formulir.
  useEffect(() => {
    if (!selected) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();
    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
    };
  }, [selected]);

  return (
    <>
      {/* PILIHAN PRODUK: foto di atas, nama dan ajakan di bawah. Produk yang belum dijual diberi label "Segera hadir". */}
      <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 sm:gap-8">
        {GINNVA_PRODUCTS.map((prod, index) => {
          const available = AVAILABLE_PRODUCT_IDS.includes(prod.id);
          return (
            <Reveal as="li" key={prod.id} delay={(index % 2) * 80} className="m-0">
              <button
                type="button"
                onClick={() => setSelected(prod)}
                aria-label={`${available ? 'Minta penawaran' : 'Tanya ketersediaan'} ${prod.name}`}
                className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-white p-0 text-left transition-colors [font:inherit] hover:border-ink/30 ${FOCUS_RING}`}
              >
                <span className="relative block aspect-16/10 w-full overflow-hidden bg-alt">
                  <Image
                    src={prod.img}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    priority={index < 2}
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                  {!available ? (
                    <span className="absolute left-3 top-3 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink">Segera hadir</span>
                  ) : null}
                </span>
                <span className="flex flex-1 items-end justify-between gap-4 border-t border-line px-5 py-4">
                  <span>
                    <span className="block text-xl font-semibold leading-snug text-ink">{prod.name}</span>
                    <span className="mt-0.5 block text-sm capitalize text-muted">{prod.sub.toLowerCase()}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-accent">
                    {available ? 'Minta penawaran' : 'Tanya ketersediaan'}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                </span>
              </button>
            </Reveal>
          );
        })}
      </ul>

      {/* FORMULIR (JENDELA): di ponsel naik dari bawah layar, di layar lebar di tengah. */}
      {selected ? (
        <div role="dialog" aria-modal="true" aria-labelledby="quote-modal-title" className="fixed inset-0 z-110 flex items-end justify-center sm:items-center sm:p-6">
          <ModalBehavior onClose={() => setSelected(null)} />
          <div className="absolute inset-0 bg-neutral-950/60" onClick={() => setSelected(null)} aria-hidden="true" />
          <div
            data-lenis-prevent
            className="relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-2xl border border-line bg-white px-5 pb-8 pt-6 sm:max-w-xl sm:rounded-2xl sm:px-8 sm:pt-8"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup formulir"
              className={`absolute right-3 top-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink hover:bg-alt ${FOCUS_RING}`}
            >
              <X className="size-6" strokeWidth={1.8} aria-hidden="true" />
            </button>

            {isAvailable ? (
              <QuotationFormPanel
                product={selected}
                options={options}
                loading={optionsLoading}
                error={optionsError}
                onRetry={retryLoadOptions}
                onDone={() => setSelected(null)}
              />
            ) : (
              <AvailabilityInquiryPanel product={selected} onDone={() => setSelected(null)} />
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}

// ====================================================================
// PANEL 1 — Quotation lengkap untuk Window Film & PPF
// ====================================================================
function QuotationFormPanel({
  product,
  options,
  loading,
  error,
  onRetry,
  onDone,
}: {
  product: ProductItem;
  options: QuotationOptions | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onDone: () => void;
}) {
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [filmProductId, setFilmProductId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [quotationNumber, setQuotationNumber] = useState<string | null>(null);

  const filmType = PRODUCT_ID_TO_TYPE[product.id];
  const filteredProducts = options?.products.filter((p) => p.product_type === filmType) ?? [];

  // Cascading vehicle helpers
  const modelsForBrand = options
    ? [...new Set(options.vehicles.filter((v) => v.brand === selectedBrand).map((v) => v.model))]
    : [];

  const variantsForModel = options
    ? options.vehicles
        .filter((v) => v.brand === selectedBrand && v.model === selectedModel && v.variant)
        .map((v) => v.variant as string)
    : [];

  const hasVariants = variantsForModel.length > 0;

  const handleBrandChange = (brand: string) => {
    setSelectedBrand(brand);
    setSelectedModel('');
    setSelectedVariant('');
    setVehicleId('');
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    setSelectedVariant('');
    // Jika tidak ada varian, langsung resolve vehicle id
    if (options) {
      const variants = options.vehicles.filter(
        (v) => v.brand === selectedBrand && v.model === model && v.variant
      );
      if (variants.length === 0) {
        const match = options.vehicles.find(
          (v) => v.brand === selectedBrand && v.model === model
        );
        setVehicleId(match ? String(match.id) : '');
      } else {
        setVehicleId('');
      }
    }
  };

  const handleVariantChange = (variant: string) => {
    setSelectedVariant(variant);
    if (options) {
      const match = options.vehicles.find(
        (v) => v.brand === selectedBrand && v.model === selectedModel && v.variant === variant
      );
      setVehicleId(match ? String(match.id) : '');
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`${baseUrl}/api/quotation/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          vehicle_id: Number(vehicleId),
          customer_name: customerName,
          customer_email: customerEmail.trim() || undefined,
          customer_phone: customerPhone,
          message: message || undefined,
          items: [{ film_product_id: Number(filmProductId) }],
          attribution: getAttribution(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Gagal mengirim permintaan penawaran.');
      }
      setQuotationNumber(json.data?.quotation_number ?? null);
      trackEvent('generate_lead', { lead_type: 'quotation', currency: 'IDR' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Terjadi kesalahan koneksi.');
    } finally {
      setSubmitting(false);
    }
  }

  // STATE SUKSES
  if (quotationNumber) {
    return (
      <SuccessPanel title="Permintaan terkirim" onDone={onDone}>
        Nomor referensi Anda: <b className="text-ink">{quotationNumber}</b>. Tim sales kami akan segera menghubungi Anda untuk {product.name}.
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3 id="quote-modal-title" className="m-0 pr-10 text-2xl font-bold tracking-[-0.01em] text-ink">
        Minta penawaran
      </h3>
      <p className="m-0 mt-1 text-base text-muted">{product.name}</p>

      {loading ? (
        <p role="status" className="m-0 mt-6 flex items-center gap-2 text-base text-muted">
          <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" />
          Memuat pilihan mobil dan produk…
        </p>
      ) : null}

      {error ? (
        <div className="mt-6">
          <ErrorBox title="Pilihan formulir belum bisa dimuat">
            <p className="m-0">{error}</p>
            <button type="button" onClick={onRetry} className={`mt-2 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-red-800 underline [font:inherit] ${FOCUS_RING}`}>
              Coba lagi
            </button>
          </ErrorBox>
        </div>
      ) : null}

      {options ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {/* Cascade Level 1 — Merek */}
          <Field id="vehicle-brand" label="Merek mobil">
            <select id="vehicle-brand" required value={selectedBrand} onChange={(e) => handleBrandChange(e.target.value)} className={INPUT}>
              <option value="" disabled>Pilih merek…</option>
              {options.brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </Field>

          {/* Cascade Level 2 — Tipe */}
          <Field id="vehicle-model" label="Tipe mobil">
            <select id="vehicle-model" required value={selectedModel} onChange={(e) => handleModelChange(e.target.value)} disabled={!selectedBrand} className={INPUT}>
              <option value="" disabled>
                {selectedBrand ? 'Pilih tipe…' : 'Pilih merek dulu'}
              </option>
              {modelsForBrand.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </Field>

          {/* Cascade Level 3 — Varian (hanya jika ada) */}
          {selectedModel && hasVariants ? (
            <Field id="vehicle-variant" label="Varian" className="sm:col-span-2">
              <select id="vehicle-variant" required value={selectedVariant} onChange={(e) => handleVariantChange(e.target.value)} className={INPUT}>
                <option value="" disabled>Pilih varian…</option>
                {variantsForModel.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </Field>
          ) : null}

          {/* Produk film */}
          <Field id="film-product" label={`Varian ${product.name}`} className="sm:col-span-2">
            <select id="film-product" required value={filmProductId} onChange={(e) => setFilmProductId(e.target.value)} className={INPUT}>
              <option value="" disabled>Pilih varian produk</option>
              {filteredProducts.map((p) => (
                <option key={p.id} value={p.id}>{productOptionLabel(p)}</option>
              ))}
            </select>
          </Field>

          {/* Data kontak */}
          <Field id="customer-name" label="Nama lengkap">
            <input
              id="customer-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama Anda"
              className={INPUT}
            />
          </Field>

          <Field id="customer-phone" label="Nomor WhatsApp">
            <input
              id="customer-phone"
              name="tel"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className={INPUT}
            />
          </Field>

          <Field id="customer-email" label="Email" hint="opsional" className="sm:col-span-2">
            <input
              id="customer-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="nama@email.com"
              className={INPUT}
            />
          </Field>

          <Field id="message" label="Catatan" hint="opsional" className="sm:col-span-2">
            <textarea id="message" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Mis. mau tanya harga depan saja" className={TEXTAREA} />
          </Field>
        </div>
      ) : null}

      {submitError ? (
        <div className="mt-5">
          <ErrorBox title="Permintaan belum terkirim">{submitError}</ErrorBox>
        </div>
      ) : null}

      <div className="mt-6">
        <button type="submit" disabled={submitting || !options} className={BTN_PRIMARY}>
          {submitting ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : null}
          {submitting ? 'Mengirim…' : 'Kirim permintaan penawaran'}
        </button>
      </div>
    </form>
  );
}

// ====================================================================
// PANEL 2 — Availability inquiry sederhana untuk Color Change & Architectural
// ====================================================================
function AvailabilityInquiryPanel({ product, onDone }: { product: ProductItem; onDone: () => void }) {
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [inquiryNumber, setInquiryNumber] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`${baseUrl}/api/inquiry/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_contact: customerContact,
          // Jenis produk disisipkan di awal catatan supaya tim sales tahu
          // produk apa yang ditanyakan, tanpa perlu kolom product_type khusus.
          message: `[${product.name}] ${message}`.trim(),
          attribution: getAttribution(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Gagal mengirim pertanyaan.');
      }
      setInquiryNumber(json.data?.inquiry_number ?? null);
      trackEvent('generate_lead', { lead_type: 'product_inquiry', currency: 'IDR' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Terjadi kesalahan koneksi.');
    } finally {
      setSubmitting(false);
    }
  }

  if (inquiryNumber) {
    return (
      <SuccessPanel title="Pertanyaan terkirim" onDone={onDone}>
        Nomor referensi Anda: <b className="text-ink">{inquiryNumber}</b>. Tim kami akan menghubungi Anda begitu ada info terbaru soal {product.name}.
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3 id="quote-modal-title" className="m-0 pr-10 text-2xl font-bold tracking-[-0.01em] text-ink">
        Tanya ketersediaan
      </h3>
      <p className="m-0 mt-2 text-base leading-relaxed text-muted">
        {product.name} belum tersedia saat ini. Tinggalkan kontak Anda dan kami akan menghubungi begitu produk ini siap dipasarkan.
      </p>

      <div className="mt-6 grid gap-5">
        <Field id="inq-name" label="Nama lengkap">
          <input
            id="inq-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama Anda"
            className={INPUT}
          />
        </Field>

        <Field id="inq-contact" label="Nomor WhatsApp atau email">
          <input
            id="inq-contact"
            name="contact"
            type="text"
            autoComplete="email"
            spellCheck={false}
            required
            value={customerContact}
            onChange={(e) => setCustomerContact(e.target.value)}
            placeholder="08xxxxxxxxxx atau nama@email.com"
            className={INPUT}
          />
        </Field>

        <Field id="inq-message" label="Catatan" hint="opsional">
          <textarea id="inq-message" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Mis. tertarik warna apa, untuk mobil apa, dsb." className={TEXTAREA} />
        </Field>
      </div>

      {submitError ? (
        <div className="mt-5">
          <ErrorBox title="Pertanyaan belum terkirim">{submitError}</ErrorBox>
        </div>
      ) : null}

      <div className="mt-6">
        <button type="submit" disabled={submitting} className={BTN_PRIMARY}>
          {submitting ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : null}
          {submitting ? 'Mengirim…' : 'Kirim pertanyaan'}
        </button>
      </div>
    </form>
  );
}
