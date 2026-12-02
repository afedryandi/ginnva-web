'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';
import Pagination from '@/components/shared/Pagination';

const PER_PAGE = 9;

interface NewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  source_url: string | null;
  published_at: string | null;
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const FALLBACK_IMAGE = '/image/image-coming-soon.webp';
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent';

function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Kalau source_url diisi, berita dianggap "link keluar" (buka tab baru) supaya admin tetap bisa memasang berita yang cuma menaut ke artikel asli
// tanpa menulis ulang. Selain itu, buka halaman detail /news/[slug].
function NewsLink({ item, className, children }: { item: NewsItem; className: string; children: React.ReactNode }) {
  if (item.source_url) {
    return (
      <a href={item.source_url} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={`/news/${item.slug}`} className={className}>
      {children}
    </Link>
  );
}

export default function NewsGrid() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/news`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Gagal memuat data berita.');
        }
        if (!cancelled) setNews(json.data as NewsItem[]);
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

  const [hero, ...rest] = news;
  const totalPages = Math.ceil(rest.length / PER_PAGE);
  const pageItems = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="bg-white py-16 sm:py-24" aria-label="Daftar berita">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        {loading ? (
          <p role="status" className="m-0 py-16 text-center text-base text-muted">
            Memuat berita…
          </p>
        ) : null}

        {error ? (
          <div role="alert" className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-base text-red-800">
            <p className="m-0 font-semibold">Berita belum bisa dimuat</p>
            <p className="m-0 mt-1 text-sm">{error} Muat ulang halaman, atau coba lagi beberapa saat.</p>
          </div>
        ) : null}

        {!loading && !error && news.length === 0 ? (
          <p className="m-0 py-16 text-center text-base text-muted">Belum ada berita yang dipublikasikan.</p>
        ) : null}

        {hero ? (
          <>
            {/* Berita terbaru */}
            <Reveal>
              <NewsLink item={hero} className={`group grid gap-6 border-b border-line pb-12 text-ink no-underline sm:gap-8 lg:grid-cols-12 lg:gap-12 lg:pb-16 ${FOCUS_RING}`}>
                <span className="relative block aspect-16/10 overflow-hidden rounded-xl border border-line bg-alt lg:col-span-7">
                  <Image
                    src={hero.cover_image || FALLBACK_IMAGE}
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex flex-col justify-center lg:col-span-5">
                  <span className="flex items-center gap-3 text-sm text-muted">
                    <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">Terbaru</span>
                    <time>{formatDate(hero.published_at)}</time>
                  </span>
                  <span className="mt-4 block text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">{hero.title}</span>
                  {hero.excerpt ? <span className="mt-4 line-clamp-4 block text-base leading-relaxed text-muted sm:text-lg">{hero.excerpt}</span> : null}
                  <span className="mt-6 inline-flex items-center gap-2 text-base font-semibold text-accent">
                    {hero.source_url ? 'Buka artikel' : 'Baca selengkapnya'}
                    {hero.source_url ? (
                      <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </span>
                </span>
              </NewsLink>
            </Reveal>

            {rest.length > 0 ? (
              <>
                <h2 className="m-0 mb-8 mt-14 text-2xl font-bold tracking-[-0.01em] text-ink sm:mt-16 sm:text-3xl">Semua berita</h2>

                <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {pageItems.map((item, idx) => (
                    <Reveal as="li" key={item.id} delay={(idx % 3) * 60} className="m-0">
                      <NewsLink item={item} className={`group flex h-full flex-col text-ink no-underline ${FOCUS_RING}`}>
                        <span className="relative block aspect-16/10 overflow-hidden rounded-xl border border-line bg-alt">
                          <Image
                            src={item.cover_image || FALLBACK_IMAGE}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                          />
                        </span>
                        <time className="mt-4 block text-sm text-muted">{formatDate(item.published_at)}</time>
                        <span className="mt-1.5 flex items-start gap-2 text-lg font-semibold leading-snug">
                          <span className="group-hover:text-accent">{item.title}</span>
                          {item.source_url ? <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted" strokeWidth={1.8} aria-label="Buka di tab baru" /> : null}
                        </span>
                        {item.excerpt ? <span className="mt-2 line-clamp-3 block text-base leading-relaxed text-muted">{item.excerpt}</span> : null}
                      </NewsLink>
                    </Reveal>
                  ))}
                </ul>

                <Pagination page={page} totalPages={totalPages} onChange={setPage} />
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}
