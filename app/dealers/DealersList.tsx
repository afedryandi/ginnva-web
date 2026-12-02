'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Clock, MapPin, Navigation, Phone, Search } from 'lucide-react';

interface OpeningHoursSchemaRow {
  '@type': 'OpeningHoursSpecification';
  dayOfWeek: string[];
  opens: string | null;
  closes: string | null;
}

interface Store {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string | null;
  opening_hours_lines: string[];
  opening_hours_schema: OpeningHoursSchemaRow[];
  latitude: number | null;
  longitude: number | null;
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id';
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function DealersList() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/stores`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Gagal memuat data dealer.');
        }
        if (!cancelled) {
          // Ginnva House ditaruh paling atas (jadi lokasi default halaman
          // & peta) — diminta user 2026-09-25. Sisa urutan dari API tetap
          // dipertahankan (stable sort), cuma toko ini yang dipindah ke
          // depan.
          const sorted = [...(json.data as Store[])].sort((a, b) => {
            const aIsDefault = a.name === 'Ginnva House';
            const bIsDefault = b.name === 'Ginnva House';
            if (aIsDefault === bIsDefault) return 0;
            return aIsDefault ? -1 : 1;
          });
          setStores(sorted);
          if (sorted.length > 0) setSelectedId(sorted[0].id);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Terjadi kesalahan koneksi ke server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredStores = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) => s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q)
    );
  }, [stores, search]);

  const selectedStore = stores.find((s) => s.id === selectedId) ?? filteredStores[0] ?? null;

  const mapSrc =
    selectedStore && selectedStore.latitude && selectedStore.longitude
      ? `https://www.google.com/maps?q=${selectedStore.latitude},${selectedStore.longitude}&output=embed`
      : null;

  // Schema LocalBusiness per dealer — penting untuk muncul di Google
  // Maps/local search dan membantu AI search memahami lokasi & jam buka
  // tiap toko.
  const dealersSchema = stores.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: stores.map((store, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'AutomotiveBusiness',
        name: store.name,
        address: {
          '@type': 'PostalAddress',
          streetAddress: store.address,
          addressLocality: store.city,
          addressCountry: 'ID',
        },
        telephone: store.phone ?? undefined,
        openingHoursSpecification: store.opening_hours_schema?.length ? store.opening_hours_schema : undefined,
        ...(store.latitude && store.longitude
          ? { geo: { '@type': 'GeoCoordinates', latitude: store.latitude, longitude: store.longitude } }
          : {}),
      },
    })),
  } : null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      {dealersSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dealersSchema) }}
        />
      )}

      {/* Daftar dealer + pencarian */}
      <div className="lg:col-span-5">
        <label htmlFor="dealerSearch" className="block text-sm font-medium text-ink">
          Cari kota atau nama toko
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-2" strokeWidth={1.8} aria-hidden="true" />
          <input
            id="dealerSearch"
            type="search"
            autoComplete="off"
            placeholder="Contoh: Jakarta"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`h-12 w-full rounded-lg border border-ink/25 bg-white pl-12 pr-4 text-base text-ink placeholder:text-muted-2 focus:border-ink ${FOCUS_RING}`}
          />
        </div>

        <div id="dealerList" aria-live="polite" className="mt-6 lg:max-h-[34rem] lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
          {loading ? (
            <p role="status" className="m-0 py-6 text-base text-muted">
              Memuat data dealer…
            </p>
          ) : null}

          {error ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">
              <p className="m-0 font-semibold">Data dealer belum bisa dimuat</p>
              <p className="m-0 mt-1 text-sm">{error} Muat ulang halaman, atau coba lagi beberapa saat.</p>
            </div>
          ) : null}

          {!loading && !error && filteredStores.length === 0 ? (
            <p className="m-0 py-6 text-base text-muted">Tidak ada dealer yang cocok dengan pencarian Anda. Coba nama kota lain.</p>
          ) : null}

          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {filteredStores.map((store) => {
              const selected = selectedStore?.id === store.id;
              const hasCoords = Boolean(store.latitude && store.longitude);
              return (
                <li key={store.id} className={`m-0 rounded-xl border bg-white transition-colors ${selected ? 'border-ink' : 'border-line hover:border-ink/30'}`}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(store.id)}
                    aria-pressed={selected}
                    className={`flex w-full cursor-pointer flex-col items-stretch gap-3 rounded-xl border-0 bg-transparent p-5 text-left [font:inherit] ${FOCUS_RING}`}
                  >
                    <span className="flex items-start gap-3">
                      <MapPin className={`mt-1 size-5 shrink-0 ${selected ? 'text-accent' : 'text-muted'}`} strokeWidth={1.8} aria-hidden="true" />
                      <span>
                        <span className="block text-lg font-semibold leading-snug text-ink">{store.name}</span>
                        <span className="block text-sm text-muted">{store.city}</span>
                      </span>
                    </span>
                    <span className="block text-base leading-relaxed text-ink/85">{store.address}</span>

                    {store.opening_hours_lines?.length > 0 ? (
                      <span className="flex items-start gap-3 text-sm leading-relaxed">
                        <Clock className="mt-0.5 size-4 shrink-0 text-muted" strokeWidth={1.8} aria-hidden="true" />
                        <span className="flex flex-col">
                          {store.opening_hours_lines.map((line, i) => (
                            <span key={i} className={line.toLowerCase().includes('libur') ? 'text-muted-2' : 'text-ink/85'}>
                              {line}
                            </span>
                          ))}
                        </span>
                      </span>
                    ) : null}
                  </button>

                  {store.phone || hasCoords ? (
                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line px-5 py-3">
                      {store.phone ? (
                        <a href={`tel:${store.phone}`} className={`inline-flex items-center gap-2 text-sm font-semibold text-ink no-underline hover:text-accent ${FOCUS_RING}`}>
                          <Phone className="size-4" strokeWidth={1.8} aria-hidden="true" />
                          {store.phone}
                        </a>
                      ) : null}
                      {hasCoords ? (
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 text-sm font-semibold text-ink no-underline hover:text-accent ${FOCUS_RING}`}
                        >
                          <Navigation className="size-4" strokeWidth={1.8} aria-hidden="true" />
                          Petunjuk arah
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Peta: di ponsel tampil di atas daftar supaya langsung terlihat saat toko dipilih; di desktop menempel di samping. */}
      <div className="order-first lg:order-none lg:col-span-7">
        <div className="relative h-72 overflow-hidden rounded-xl border border-line bg-alt sm:h-96 lg:sticky lg:top-24 lg:h-[34rem]">
          {mapSrc ? (
            <iframe
              key={selectedStore?.id}
              src={mapSrc}
              className="absolute inset-0 size-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={selectedStore ? `Peta lokasi ${selectedStore.name}` : 'Peta lokasi dealer'}
            />
          ) : (
            <div className="flex size-full items-center justify-center p-6 text-center text-base text-muted">
              {loading ? 'Memuat peta…' : 'Pilih dealer di daftar untuk melihat lokasinya di peta.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
