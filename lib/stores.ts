// Data toko/dealer untuk halaman yang dirender di SERVER (halaman kota, skema LocalBusiness, sitemap). Beda dengan DealersList (klien):
// di sini datanya sudah ada di HTML pertama, jadi mesin pencari dan AI search langsung membacanya tanpa menjalankan JavaScript.
import { SITE_URL } from '@/config/seo';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.ginnva.id';

export interface OpeningHoursSchemaRow {
  '@type': 'OpeningHoursSpecification';
  dayOfWeek: string[];
  opens: string | null;
  closes: string | null;
}

export interface Store {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string | null;
  maps_url?: string | null;
  opening_hours_lines: string[];
  opening_hours_schema: OpeningHoursSchemaRow[];
  latitude: number | null;
  longitude: number | null;
}

/** Daftar toko aktif dari API; kosong bila API tidak terjangkau (halaman tidak boleh gagal build/render karenanya). Disegarkan tiap 1 jam. */
export async function getStores(): Promise<Store[]> {
  try {
    const res = await fetch(`${API_URL}/api/stores`, { headers: { Accept: 'application/json' }, next: { revalidate: 3600 } });
    const json = await res.json();

    return res.ok && json.success && Array.isArray(json.data) ? (json.data as Store[]) : [];
  } catch {
    return [];
  }
}

/** "Jakarta Selatan" -> "jakarta-selatan" */
export function citySlug(city: string): string {
  return city
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Toko dikelompokkan per kota; Ginnva House (toko sendiri) selalu paling depan di kotanya. */
export function storesByCity(stores: Store[]): { slug: string; city: string; stores: Store[] }[] {
  const groups = new Map<string, { slug: string; city: string; stores: Store[] }>();

  for (const store of stores) {
    const slug = citySlug(store.city);
    if (!slug) continue;
    const group = groups.get(slug) ?? { slug, city: store.city, stores: [] };
    group.stores.push(store);
    groups.set(slug, group);
  }

  for (const group of groups.values()) {
    group.stores.sort((a, b) => Number(b.name === 'Ginnva House') - Number(a.name === 'Ginnva House'));
  }

  return [...groups.values()];
}

/** Toko milik Ginnva sendiri (bukan dealer mitra). Halaman kota dan sitemap hanya memuat toko sendiri: pemilik: mitra keberatan namanya ditonjolkan (2026-12-16). */
export function isOwnStore(store: Store): boolean {
  return store.name === 'Ginnva House';
}

/** Kota yang punya toko Ginnva sendiri; dipakai halaman kota, sitemap, dan tautan kota di /dealers. Dealer mitra tidak ikut. */
export function ownStoreCities(stores: Store[]): { slug: string; city: string; stores: Store[] }[] {
  return storesByCity(stores.filter(isOwnStore));
}

/** Wilayah yang dilayani Ginnva House selain kota tokonya (keterangan pemilik, 2026-12-16): pelanggan datang dari Jakarta; ada antar-jemput mobil dan pasang kaca film di lokasi. */
export const OWN_STORE_SERVICE_AREAS = ['Jakarta Barat', 'Jakarta Pusat', 'Jakarta Utara', 'Jakarta Selatan'];

/** Skema schema.org untuk satu toko. Hanya bidang yang benar-benar ada di data yang diisi. */
export function storeSchema(store: Store, cityPath?: string): Record<string, unknown> {
  return {
    '@type': 'AutomotiveBusiness',
    '@id': `${SITE_URL}/dealers#store-${store.id}`,
    name: store.name === 'Ginnva House' ? 'Ginnva House' : `${store.name} — Dealer Resmi Ginnva`,
    brand: { '@type': 'Brand', name: 'Ginnva' },
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    url: cityPath ? `${SITE_URL}${cityPath}` : `${SITE_URL}/dealers`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.address,
      addressLocality: store.city,
      addressCountry: 'ID',
    },
    ...(store.phone ? { telephone: store.phone } : {}),
    ...(store.opening_hours_schema?.length ? { openingHoursSpecification: store.opening_hours_schema } : {}),
    ...(store.latitude && store.longitude ? { geo: { '@type': 'GeoCoordinates', latitude: store.latitude, longitude: store.longitude } } : {}),
    ...(store.maps_url ? { hasMap: store.maps_url } : {}),
    areaServed: isOwnStore(store) ? [store.city, ...OWN_STORE_SERVICE_AREAS] : store.city,
    makesOffer: [
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pemasangan Kaca Film Mobil Ginnva' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pemasangan Paint Protection Film (PPF) Ginnva' } },
    ],
  };
}
