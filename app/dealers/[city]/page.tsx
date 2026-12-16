import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { seoDefaults, canonical, SITE_URL } from '@/config/seo';
import { getStores, ownStoreCities, storeSchema, isOwnStore, OWN_STORE_SERVICE_AREAS, type Store } from '@/lib/stores';
import JsonLd from '@/components/seo/JsonLd';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

// Halaman lokal per kota ("Pasang Kaca Film & PPF di Jakarta Selatan"): satu halaman untuk tiap kota yang punya toko/dealer aktif, dibuat
// otomatis dari data toko di API. Isinya dirender di server supaya alamat, jam buka, dan skema LocalBusiness sudah ada di HTML pertama.
// Next.js 16: params adalah Promise (lihat news/[slug]/page.tsx).
interface PageProps {
  params: Promise<{ city: string }>;
}

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

async function findCity(slug: string) {
  const groups = ownStoreCities(await getStores());

  return { group: groups.find((g) => g.slug === slug) ?? null, groups };
}

function names(stores: Store[]): string {
  return stores.map((s) => s.name).join(', ');
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { city } = await params;
  const { group } = await findCity(city);

  if (!group) {
    return { title: 'Lokasi Tidak Ditemukan', robots: { index: false, follow: true } };
  }

  // Nama situs ditambahkan otomatis oleh template judul di layout, jadi judul di sini sengaja pendek.
  const serves = group.stores.some(isOwnStore);
  const title = serves ? `Pasang Kaca Film & PPF di ${group.city}, Melayani Jakarta` : `Pasang Kaca Film & PPF di ${group.city}`;
  const description = serves
    ? `Pasang kaca film mobil dan Paint Protection Film (PPF) Ginnva di ${group.city}: ${names(group.stores)}. Melayani pelanggan Jakarta dengan antar-jemput mobil dan pasang kaca film di lokasi. Garansi resmi.`
    : `Pasang kaca film mobil dan Paint Protection Film (PPF) Ginnva di ${group.city}: ${names(group.stores)}. Pemasangan oleh teknisi terlatih dengan garansi resmi. Lihat alamat, jam buka, dan cara memesan.`;

  return {
    ...seoDefaults,
    ...canonical(`/dealers/${group.slug}`),
    title,
    description,
    openGraph: { ...seoDefaults.openGraph, title, description, url: `${SITE_URL}/dealers/${group.slug}` },
    twitter: { ...seoDefaults.twitter, title, description },
  };
}

function StoreCard({ store }: { store: Store }) {
  const directions = store.maps_url || (store.latitude && store.longitude ? `https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}` : null);

  return (
    <article className="rounded-lg border border-ink/15 bg-white p-6 sm:p-8">
      <h3 className="m-0 text-2xl font-bold text-ink">{store.name}</h3>
      <p className="m-0 mt-4 flex gap-3 text-base leading-relaxed text-ink">
        <MapPin className="mt-1 size-5 shrink-0 text-muted" strokeWidth={1.8} aria-hidden="true" />
        <span>{store.address}</span>
      </p>
      {store.opening_hours_lines?.length ? (
        <p className="m-0 mt-3 flex gap-3 text-base leading-relaxed text-ink">
          <Clock className="mt-1 size-5 shrink-0 text-muted" strokeWidth={1.8} aria-hidden="true" />
          <span>{store.opening_hours_lines.join(' · ')}</span>
        </p>
      ) : null}
      {store.phone ? (
        <p className="m-0 mt-3 flex gap-3 text-base text-ink">
          <Phone className="mt-1 size-5 shrink-0 text-muted" strokeWidth={1.8} aria-hidden="true" />
          <a href={`tel:${store.phone.replace(/[^+\d]/g, '')}`} className={`text-ink underline underline-offset-4 ${FOCUS_RING}`}>{store.phone}</a>
        </p>
      ) : null}
      {directions ? (
        <a
          href={directions}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-5 inline-flex items-center gap-2 text-base font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}
        >
          <Navigation className="size-4" strokeWidth={1.8} aria-hidden="true" />
          Petunjuk arah di Google Maps
        </a>
      ) : null}
    </article>
  );
}

export default async function CityDealersPage({ params }: PageProps) {
  const { city } = await params;
  const { group, groups } = await findCity(city);

  // API tidak terjangkau (daftar toko kosong): jangan tampilkan 404 yang bisa ikut tersimpan di cache dan terbaca Google; biarkan error sementara.
  if (!group && groups.length === 0) {
    throw new Error('Data toko belum bisa dimuat dari API.');
  }

  if (!group) {
    notFound();
  }

  const lead = group.stores[0];
  const serves = group.stores.some(isOwnStore);
  const areas = OWN_STORE_SERVICE_AREAS.join(', ');
  const others = groups.filter((g) => g.slug !== group.slug);

  const faqs = [
    {
      q: `Di mana tempat pasang kaca film dan PPF Ginnva di ${group.city}?`,
      a: group.stores.map((s) => `${s.name}, ${s.address}`).join('. ') + '.',
    },
    {
      q: `Jam berapa tempat pasang kaca film dan PPF Ginnva di ${group.city} buka?`,
      a: group.stores
        .map((s) => (s.opening_hours_lines?.length ? `${s.name}: ${s.opening_hours_lines.join(', ')}` : null))
        .filter(Boolean)
        .join('. ') || 'Hubungi toko untuk jam operasional terbaru.',
    },
    {
      q: `Bagaimana cara memesan pemasangan kaca film atau PPF Ginnva di ${group.city}?`,
      a: 'Ajukan permintaan penawaran lewat halaman Minta Penawaran di ginnva.id, atau hubungi toko langsung lewat nomor telepon yang tertera. Setelah jadwal disepakati, mobil dikerjakan oleh teknisi terlatih.',
    },
    ...(serves
      ? [
          {
            q: 'Apakah Ginnva melayani pelanggan dari Jakarta?',
            a: `Ya. Ginnva House melayani pelanggan dari ${areas}. Tersedia layanan antar-jemput mobil, dan pemasangan kaca film bisa dilakukan di lokasi pelanggan. Hubungi kami untuk mengatur jadwal.`,
          },
        ]
      : []),
    {
      q: `Apakah kaca film dan PPF Ginnva di ${group.city} bergaransi?`,
      a: 'Ya. Setiap pemasangan mendapat garansi resmi Ginnva yang diterbitkan digital lewat sistem E-Warranty. Lama garansi berbeda per seri produk; lihat halaman Garansi untuk rinciannya.',
    },
  ];

  return (
    <main data-page="dealers" data-nav="services" className="min-h-[80vh] bg-white">
      <JsonLd
        data={[
          { '@context': 'https://schema.org', '@graph': group.stores.map((s) => storeSchema(s, `/dealers/${group.slug}`)) },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Dealer', path: '/dealers' },
          { name: group.city, path: `/dealers/${group.slug}` },
        ]}
      />

      <section className="bg-neutral-950 text-white">
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-12 pt-32 sm:px-8 sm:pb-16 lg:px-10">
          <h1 className="m-0 max-w-4xl text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            Pasang Kaca Film &amp; PPF di {group.city}
          </h1>
          <p className="m-0 mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {group.stores.length === 1
              ? `${lead.name} adalah ${lead.name === 'Ginnva House' ? 'toko resmi Ginnva' : 'dealer resmi Ginnva'} di ${group.city} untuk pemasangan kaca film mobil dan Paint Protection Film (PPF), dengan garansi resmi.`
              : `${group.stores.length} lokasi resmi Ginnva di ${group.city} (${names(group.stores)}) melayani pemasangan kaca film mobil dan Paint Protection Film (PPF), dengan garansi resmi.`}
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10" aria-labelledby="lokasi-title">
        <h2 id="lokasi-title" className="m-0 text-3xl font-bold text-ink sm:text-4xl">
          {group.stores.length === 1 ? 'Lokasi dan jam buka' : 'Lokasi dan jam buka tiap dealer'}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {group.stores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </section>

      {serves ? (
        <section className="mx-auto w-full max-w-[1320px] px-5 pb-4 sm:px-8 lg:px-10" aria-labelledby="jakarta-title">
          <h2 id="jakarta-title" className="m-0 text-3xl font-bold text-ink sm:text-4xl">Melayani pelanggan dari Jakarta</h2>
          <p className="m-0 mt-4 max-w-3xl text-base leading-relaxed text-muted">
            Pelanggan Ginnva House datang dari {areas}. Kami menyediakan layanan antar-jemput mobil, dan untuk kaca film, pemasangan bisa dilakukan di lokasi pelanggan. Hubungi toko untuk mengatur jadwal.
          </p>
        </section>
      ) : null}

      <section className="bg-alt" aria-labelledby="layanan-title">
        <div className="mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <h2 id="layanan-title" className="m-0 text-3xl font-bold text-ink sm:text-4xl">Yang bisa dipasang di {group.city}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="m-0 text-xl font-bold text-ink">Kaca Film Mobil</h3>
              <p className="m-0 mt-3 text-base leading-relaxed text-muted">
                Kaca film Bi-silver Sputtering dan Nano-Ceramic untuk menolak panas dan UV, dengan pilihan tingkat kegelapan untuk kaca depan, samping, dan belakang.
              </p>
              <Link href="/product/kaca-film-mobil" className={`mt-3 inline-block text-base font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}>
                Lihat kaca film Ginnva
              </Link>
            </div>
            <div>
              <h3 className="m-0 text-xl font-bold text-ink">Paint Protection Film (PPF)</h3>
              <p className="m-0 mt-3 text-base leading-relaxed text-muted">
                Film pelindung cat yang menahan baret halus, batu kecil, dan paparan sinar matahari, dipasang presisi oleh teknisi terlatih.
              </p>
              <Link href="/product/film-pelindung-cat" className={`mt-3 inline-block text-base font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}>
                Lihat PPF Ginnva
              </Link>
            </div>
          </div>
          <p className="m-0 mt-8 text-base text-ink">
            Siap memesan?{' '}
            <Link href="/quote" className={`font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}>Minta penawaran</Link>
            {' '}atau cek{' '}
            <Link href="/warranty" className={`font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}>garansi resmi Ginnva</Link>.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10" aria-labelledby="faq-kota-title">
        <h2 id="faq-kota-title" className="m-0 text-3xl font-bold text-ink sm:text-4xl">Pertanyaan umum</h2>
        <div className="mt-6 max-w-3xl divide-y divide-ink/15 border-y border-ink/15">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className={`cursor-pointer list-none text-lg font-semibold text-ink ${FOCUS_RING}`}>{f.q}</summary>
              <p className="m-0 mt-3 text-base leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>

        {others.length > 0 ? (
          <p className="m-0 mt-10 text-base text-ink">
            Lokasi lain:{' '}
            {others.map((g, i) => (
              <React.Fragment key={g.slug}>
                {i > 0 ? ', ' : null}
                <Link href={`/dealers/${g.slug}`} className={`font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}>{g.city}</Link>
              </React.Fragment>
            ))}
            {' · '}
            <Link href="/dealers" className={`font-semibold text-accent underline underline-offset-4 ${FOCUS_RING}`}>Semua dealer</Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
