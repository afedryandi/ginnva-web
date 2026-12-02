'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, LayoutGrid, Maximize2, Newspaper } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

interface CaseStudyItem {
  id: number;
  title: string;
  short_title: string;
  image: string | null;
  before_image?: string | null;
  alt_text?: string | null;
  film_product?: { name: string } | null;
}

interface NewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  source_url: string | null;
  published_at: string | null;
  category?: string | null;
  cover_alt?: string | null;
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const FALLBACK_IMAGE = '/image/image-coming-soon.webp';

function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
export default function CaseAndNewsSection() {
  const [cases, setCases] = useState<CaseStudyItem[]>([]);
  const [activeCaseId, setActiveCaseId] = useState<number | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  // Tampilan foto sebelum pemasangan (hanya bila kasus punya fotonya); kembali ke sesudah saat kasus lain dipilih.
  const [showBefore, setShowBefore] = useState(false);

  // Tutup lightbox dengan tombol Escape
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen]);

  // Galeri pemasangan — diurutkan sesuai sort_order yang diatur admin
  // lewat drag-reorder di Filament (CaseStudyResource).
  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/case-studies`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        const json = await res.json();
        if (res.ok && json.success && !cancelled) {
          const items = json.data as CaseStudyItem[];
          setCases(items);
          if (items.length > 0) setActiveCaseId(items[0].id);
        }
      })
      .catch(() => {
        // Dibiarkan kosong kalau API gagal — tidak fallback ke data
        // dummy lagi, sama seperti pola yang sudah dipakai untuk News.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Hanya butuh 5 berita terbaru: 1 jadi sorotan besar (.media), 4
  // sisanya jadi list ringkas di sampingnya — sesuai layout yang sudah
  // ada di CSS (.news .media + .news .list).
  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/news?limit=5`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        const json = await res.json();
        if (res.ok && json.success && !cancelled) {
          setNews(json.data as NewsItem[]);
        }
      })
      .catch(() => {
        // Sama seperti di atas — sengaja dibiarkan kosong, bukan dummy.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeCase = cases.find((c) => c.id === activeCaseId) || cases[0];
  const [featuredNews, ...restNews] = news;

  return (
    <>
      {/* ===================== GALERI PEMASANGAN ===================== */}
      <section className="bg-alt py-20 sm:py-28" id="case">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Galeri Pemasangan</h2>
              <p className="m-0 mt-3 text-base text-muted">Case Show</p>
            </div>
            <Link
              href="/case"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-ink/30 decoration-1 underline-offset-8 transition-[text-decoration-color] hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Selengkapnya
              <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </Reveal>

          {cases.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-16 text-center">
              <LayoutGrid className="size-9 text-muted-2" strokeWidth={1.5} aria-hidden="true" />
              <p className="m-0 mt-4 text-xl font-bold text-ink">Galeri segera hadir</p>
              <p className="m-0 mt-2 max-w-md text-base text-muted">Kami sedang mengumpulkan dokumentasi hasil pemasangan terbaik. Pantau terus halaman ini.</p>
            </div>
          ) : (
            <Reveal delay={80}>
              {/* Foto utama: rasio 16:9, bisa diperbesar. Bila kasus punya foto sebelum pemasangan, ada tombol untuk membandingkan. */}
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-white">
                <Image
                  key={`${activeCase.id}-${showBefore ? 'before' : 'after'}`}
                  src={(showBefore && activeCase.before_image) || activeCase.image || FALLBACK_IMAGE}
                  alt={activeCase.alt_text || `${activeCase.title}${showBefore ? ' (sebelum pemasangan)' : ''}`}
                  fill
                  sizes="(max-width: 1320px) 100vw, 1240px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Perbesar foto ${activeCase.title}`}
                  className="absolute bottom-3 right-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Maximize2 className="size-5" strokeWidth={1.8} aria-hidden="true" />
                </button>
                {activeCase.before_image ? (
                  <div className="absolute left-3 top-3 inline-flex rounded-full bg-white p-1 text-sm font-semibold">
                    {(['Sebelum', 'Sesudah'] as const).map((label) => {
                      const on = (label === 'Sebelum') === showBefore;
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setShowBefore(label === 'Sebelum')}
                          className={`h-8 cursor-pointer rounded-full border-0 px-4 [font:inherit] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${on ? 'bg-ink text-white' : 'bg-transparent text-muted hover:text-ink'}`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* Keterangan kasus: nama kendaraan dan layanan, lalu produk film yang dipasang (bila tercatat). */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="m-0 text-2xl font-bold leading-tight tracking-tight text-ink">{activeCase.title}</h3>
                {activeCase.film_product?.name ? (
                  <p className="m-0 inline-flex items-center gap-2 text-sm text-muted">
                    Produk terpasang
                    <span className="rounded-full bg-accent/10 px-3 py-1 font-semibold text-accent">{activeCase.film_product.name}</span>
                  </p>
                ) : null}
              </div>

              {/* Pilihan kasus lain: deretan kecil yang bisa digeser di ponsel. */}
              <ul className="m-0 mt-6 flex list-none gap-3 overflow-x-auto p-0 pb-2 [scrollbar-width:thin]">
                {cases.map((item) => {
                  const on = activeCase.id === item.id;
                  return (
                    <li key={item.id} className="w-40 shrink-0 sm:w-48">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setActiveCaseId(item.id);
                          setShowBefore(false);
                        }}
                        className="group block w-full cursor-pointer border-0 bg-transparent p-0 text-left [font:inherit] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                      >
                        <span className={`relative block aspect-4/3 overflow-hidden rounded-xl border bg-white transition-colors ${on ? 'border-ink' : 'border-line group-hover:border-ink/30'}`}>
                          <Image src={item.image || FALLBACK_IMAGE} alt="" fill sizes="192px" className={`object-cover transition-opacity ${on ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`} />
                        </span>
                        <span className={`mt-2 block text-sm leading-snug ${on ? 'font-semibold text-ink' : 'text-muted'}`}>{item.short_title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          )}
        </div>
      </section>

      {/* ===================== BERITA ===================== */}
      <section className="bg-white py-20 sm:py-28" id="news">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Berita Terbaru</h2>
              <p className="m-0 mt-3 text-base text-muted">News</p>
            </div>
            <Link
              href="/news"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-ink/30 decoration-1 underline-offset-8 transition-[text-decoration-color] hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Selengkapnya
              <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </Reveal>

          {news.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-line bg-alt px-6 py-16 text-center">
              <Newspaper className="size-9 text-muted-2" strokeWidth={1.5} aria-hidden="true" />
              <p className="m-0 mt-4 text-xl font-bold text-ink">Berita segera hadir</p>
              <p className="m-0 mt-2 max-w-md text-base text-muted">Kami akan segera membagikan berita dan informasi terbaru seputar Ginnva Shield Indonesia.</p>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Berita utama: foto 16:9, tanggal, judul, ringkasan, lalu satu tautan baca. Tautan ke sumber luar dibuka di tab baru. */}
              {featuredNews && (
                <Reveal className="lg:col-span-7" delay={60}>
                  <Link
                    href={featuredNews.source_url || `/news/${featuredNews.slug}`}
                    target={featuredNews.source_url ? '_blank' : undefined}
                    rel={featuredNews.source_url ? 'noopener noreferrer' : undefined}
                    className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    <span className="relative block aspect-video overflow-hidden rounded-2xl border border-line bg-alt">
                      <Image
                        src={featuredNews.cover_image || FALLBACK_IMAGE}
                        alt={featuredNews.cover_alt || ''}
                        fill
                        sizes="(max-width: 1024px) 100vw, 740px"
                        className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.02]"
                      />
                    </span>
                    <span className="mt-5 flex items-center gap-3 text-sm text-muted">
                      <time dateTime={featuredNews.published_at ?? undefined}>{formatDate(featuredNews.published_at)}</time>
                      {featuredNews.category ? <span className="rounded-full border border-line px-3 py-0.5 text-xs font-semibold text-ink">{featuredNews.category}</span> : null}
                    </span>
                    <h3 className="m-0 mt-2 text-2xl font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent sm:text-3xl">{featuredNews.title}</h3>
                    {featuredNews.excerpt ? <p className="m-0 mt-3 line-clamp-3 max-w-2xl text-base leading-relaxed text-muted">{featuredNews.excerpt}</p> : null}
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                      Baca selengkapnya
                      {featuredNews.source_url ? <ArrowUpRight className="size-4" strokeWidth={1.8} aria-hidden="true" /> : <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />}
                    </span>
                  </Link>
                </Reveal>
              )}

              {/* Berita lain: daftar ringkas bergaris tipis, foto kecil di kiri dan tanggal serta judul di kanan. */}
              <Reveal className="lg:col-span-5" delay={120}>
                <ul className="m-0 list-none border-t border-line p-0">
                  {restNews.map((item) => (
                    <li key={item.id} className="border-b border-line">
                      <Link
                        href={item.source_url || `/news/${item.slug}`}
                        target={item.source_url ? '_blank' : undefined}
                        rel={item.source_url ? 'noopener noreferrer' : undefined}
                        className="group flex items-start gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                      >
                        <span className="relative block aspect-4/3 w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-alt sm:w-36">
                          <Image src={item.cover_image || FALLBACK_IMAGE} alt={item.cover_alt || ''} fill sizes="144px" className="object-cover" />
                        </span>
                        <span className="min-w-0">
                          <time className="block text-sm text-muted" dateTime={item.published_at ?? undefined}>{formatDate(item.published_at)}</time>
                          <span className="mt-1 line-clamp-3 block text-base font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                            {item.title}
                            {item.source_url ? <ArrowUpRight className="ml-1 inline size-4 align-[-2px] text-muted-2" strokeWidth={1.8} aria-label="Dibuka di tab baru" /> : null}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          )}
        </div>
      </section>

      {/* ===================== LIGHTBOX FOTO GALERI ===================== */}
      {lightboxOpen && activeCase && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Foto ${activeCase.title}`} onClick={() => setLightboxOpen(false)}>
          <button
            className="lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Tutup"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <Image
              src={(showBefore && activeCase.before_image) || activeCase.image || FALLBACK_IMAGE}
              alt={activeCase.alt_text || activeCase.title}
              fill
              style={{ objectFit: 'contain' }}
            />
          </div>
          <div className="lightbox-caption">{activeCase.title}</div>
        </div>
      )}
    </>
  );
}