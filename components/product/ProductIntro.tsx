import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

interface IntroProps {
  title: string;
  subTitle: string;
  description: string;
  imgUrl: string;
  ctaLabel?: string;
  comingSoon?: boolean;
  // Angka ringkas di bawah deskripsi (opsional). Isi hanya dengan angka yang sudah terverifikasi di spesifikasi produk.
  highlights?: { value: string; label: string }[];
}

// Subjudul dikirim dalam huruf kapital dari data lama; ditampilkan sebagai huruf judul biasa supaya lebih tenang dibaca.
function toTitleCase(text: string): string {
  return text.toLowerCase().replace(/(^|\s)(\S)/g, (_, space: string, ch: string) => space + ch.toUpperCase());
}

export default function ProductIntro({ title, subTitle, description, imgUrl, ctaLabel, comingSoon, highlights }: IntroProps) {
  const imageSource = imgUrl && imgUrl.trim() !== '' ? imgUrl : '/image/image-coming-soon.webp';
  const buttonLabel = ctaLabel ?? 'Minta penawaran';

  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="product-intro-title">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-3/2 overflow-hidden rounded-xl border border-line bg-alt">
              <Image src={imageSource} alt={title || 'Produk Ginnva'} fill priority sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-6">
            <h2 id="product-intro-title" className="m-0 text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
              {title}
            </h2>
            <p className="m-0 mt-3 text-base text-muted">{toTitleCase(subTitle)}</p>
            <p className="m-0 mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg sm:leading-8">{description}</p>

            {highlights?.length ? (
              <dl className="m-0 mt-8 grid max-w-xl grid-cols-3 border-t border-ink/15">
                {highlights.map(({ value, label }, i) => (
                  <div key={label} className={`py-5 pr-3 ${i > 0 ? 'border-l border-ink/15 pl-3 sm:pl-5' : ''}`}>
                    <dd className="m-0 text-3xl font-bold leading-none tabular-nums tracking-tight text-ink sm:text-4xl">{value}</dd>
                    <dt className="mt-2 text-sm leading-snug text-muted">{label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}

            {comingSoon ? (
              <div className="mt-8 flex max-w-xl items-start gap-3 rounded-xl border border-line bg-alt px-4 py-3.5">
                <Bell className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.8} aria-hidden="true" />
                <div>
                  <p className="m-0 text-base font-semibold text-ink">Segera hadir</p>
                  <p className="m-0 mt-0.5 text-sm leading-relaxed text-muted">Produk ini sedang dalam persiapan. Hubungi kami untuk info ketersediaan.</p>
                </div>
              </div>
            ) : null}

            <div className="mt-8">
              <Link
                href="/quote"
                className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-7 text-base font-semibold text-white no-underline transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {buttonLabel}
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
