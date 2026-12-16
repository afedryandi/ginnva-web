import React from 'react';
import { Metadata } from 'next';
import { seoDefaults, canonical } from '@/config/seo';
import Image from 'next/image';
import Reveal from '@/components/motion/Reveal';
import Link from 'next/link';
import DealersList from './DealersList';
import JsonLd from '@/components/seo/JsonLd';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { getStores, ownStoreCities, storeSchema } from '@/lib/stores';

export const metadata: Metadata = {
  ...seoDefaults,
  ...canonical('/dealers'),
  title: 'Dealer Resmi Ginnva — Lokasi Instalasi di Seluruh Indonesia',
  description: 'Temukan dealer dan pusat instalasi resmi Ginnva terdekat di kota Anda. Pemasangan oleh teknisi bersertifikat dengan garansi resmi.',
  openGraph: {
    ...seoDefaults.openGraph,
    title: 'Dealer Resmi Ginnva — Lokasi Instalasi di Seluruh Indonesia',
    description: 'Temukan dealer dan pusat instalasi resmi Ginnva terdekat di kota Anda. Pemasangan oleh teknisi bersertifikat dengan garansi resmi.',
    url: 'https://ginnva.id/dealers',
  },
  twitter: {
    ...seoDefaults.twitter,
    title: 'Dealer Resmi Ginnva — Lokasi Instalasi di Seluruh Indonesia',
    description: 'Temukan dealer dan pusat instalasi resmi Ginnva terdekat di kota Anda. Pemasangan oleh teknisi bersertifikat dengan garansi resmi.',
  },
};

export default async function DealersPage() {
  // Data toko diambil di server supaya skema LocalBusiness dan tautan kota sudah ada di HTML pertama (DealersList di bawah dirender di klien).
  const stores = await getStores();
  const cities = ownStoreCities(stores);

  return (
    <main data-page="dealers" data-nav="services" className="min-h-[80vh] bg-white">
      {stores.length > 0 ? <JsonLd data={{ '@context': 'https://schema.org', '@graph': stores.map((s) => storeSchema(s)) }} /> : null}
      <BreadcrumbSchema items={[{ name: 'Dealer', path: '/dealers' }]} />

      {/* Banner atas. Foto latar: /public/image/building-image.webp; ganti berkasnya bila ada foto yang lebih baru. */}
      <section className="relative isolate flex min-h-[40svh] items-end overflow-hidden bg-neutral-950 text-white sm:min-h-[46svh]">
        <Image src="/image/building-image.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/40 to-black/50" />
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:px-10">
          <Reveal>
            <h1 className="m-0 text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">Lokasi Dealer</h1>
            <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Temukan pusat instalasi resmi Ginnva terdekat, lengkap dengan alamat, jam buka, dan petunjuk arah.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-24" aria-label="Daftar dealer">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <DealersList />

          {cities.length > 0 ? (
            <nav aria-label="Dealer per kota" className="mt-12 border-t border-ink/15 pt-8">
              <h2 className="m-0 text-2xl font-bold text-ink">Pasang kaca film dan PPF Ginnva per kota</h2>
              <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
                {cities.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/dealers/${c.slug}`} className="text-base font-semibold text-accent underline underline-offset-4">
                      {c.city}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </section>
    </main>
  );
}