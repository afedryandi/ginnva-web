import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import sanitizeHtml from 'sanitize-html';
import Reveal from '@/components/motion/Reveal';

interface NewsDetailContentProps {
  title: string;
  publishedAt: string | null;
  coverImage: string | null;
  excerpt: string | null;
  content: string | null;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Regex cleanup dulu (buang <p>/<figcaption> yang isinya cuma URL bare, sisa
// artefak dari embed/paste di Filament RichEditor) — DILAKUKAN SEBELUM
// sanitizeHtml() supaya cleanup pattern-nya tidak perlu tahu-menahu soal
// struktur tag yang sudah disaring sanitizer.
function stripBareUrlArtifacts(html: string): string {
  return html
    .replace(/<p[^>]*>\s*https?:\/\/[^\s<"']+\s*<\/p>/gi, '')
    .replace(/<figcaption[^>]*>\s*https?:\/\/[^\s<"']+\s*<\/figcaption>/gi, '')
    .replace(/(<img[^>]*\/?>)\s*https?:\/\/[^\s<"']+/gi, '$1');
}

// Sanitasi XSS SUNGGUHAN — sebelumnya cuma regex cleanup URL (tidak menyaring
// <script>, event handler onerror/onload, javascript: href, dll), padahal
// halaman ini publik dan kontennya di-render lewat dangerouslySetInnerHTML.
// Kompromi akun admin/Filament atau bug CMS tetap bisa terjadi — sanitizer
// ini jadi lapisan pertahanan terakhir sebelum HTML mentah sampai ke browser
// setiap pengunjung.
function sanitizeContent(html: string): string {
  return sanitizeHtml(stripBareUrlArtifacts(html), {
    allowedTags: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'span', 'div',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
      '*': ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      // Cegah reverse tabnabbing (window.opener) pada link yang buka tab baru.
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
    },
  });
}

// Gaya isi artikel. Isinya HTML dari editor CMS tanpa kelas, jadi elemen diatur dari pembungkusnya lewat selector turunan.
// Lebar baca dibatasi ~70 karakter; judul bagian, daftar, kutipan, tabel, dan gambar punya jarak yang konsisten.
const PROSE = [
  'text-lg leading-8 text-ink/85',
  '[&_p]:m-0 [&_p]:mb-6',
  '[&_h1]:mb-4 [&_h1]:mt-12 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:tracking-[-0.02em] [&_h1]:text-ink',
  '[&_h2]:mb-4 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:tracking-[-0.02em] [&_h2]:text-ink sm:[&_h2]:text-3xl',
  '[&_h3]:mb-3 [&_h3]:mt-10 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:text-ink',
  '[&_h4]:mb-3 [&_h4]:mt-8 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-ink',
  '[&_strong]:font-semibold [&_strong]:text-ink',
  '[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-ink',
  '[&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-2 [&_li]:pl-1 [&_li]:marker:text-muted-2',
  '[&_blockquote]:mb-6 [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-5 [&_blockquote]:text-ink',
  '[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line',
  '[&_figure]:m-0 [&_figure]:mb-8 [&_img]:my-8 [&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-line',
  '[&_figure_img]:my-0 [&_figcaption]:hidden',
  '[&_table]:my-8 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:text-base',
  '[&_th]:border-b [&_th]:border-ink/20 [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-semibold [&_th]:text-ink',
  '[&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5',
].join(' ');

// Halaman artikel: jejak halaman, judul, tanggal, ringkasan, foto sampul, isi, lalu ajakan menghubungi tim. Navbar di halaman ini putih,
// jadi bagian atas diberi jarak untuk menyiasati navbar yang menempel.
export default function NewsDetailContent({ title, publishedAt, coverImage, excerpt, content }: NewsDetailContentProps) {
  return (
    <article className="bg-white pb-20 pt-28 sm:pb-28 sm:pt-32">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <nav aria-label="Jejak halaman" className="mb-8 flex items-center gap-1.5 text-sm text-muted">
          <Link href="/news" className="text-muted no-underline hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            Berita
          </Link>
          <ChevronRight className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span className="truncate text-ink" aria-current="page">
            {title}
          </span>
        </nav>

        <Reveal className="mx-auto max-w-3xl">
          {publishedAt ? <time dateTime={publishedAt} className="block text-sm text-muted">{formatDate(publishedAt)}</time> : null}
          <h1 className="m-0 mt-3 text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl">{title}</h1>
          {excerpt ? <p className="m-0 mt-6 text-lg leading-relaxed text-muted sm:text-xl sm:leading-8">{excerpt}</p> : null}
        </Reveal>

        {coverImage ? (
          <Reveal delay={80} className="mx-auto mt-10 max-w-5xl sm:mt-12">
            <div className="relative aspect-16/9 overflow-hidden rounded-xl border border-line bg-alt">
              <Image src={coverImage} alt={title} fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
            </div>
          </Reveal>
        ) : null}

        {/*
          content berasal dari Filament RichEditor (HTML), bukan plain text/markdown, jadi wajib dirender lewat dangerouslySetInnerHTML.
          sanitizeContent() menyaring lewat allowlist tag/atribut (sanitize-html) sebelum dirender: halaman ini publik, jadi kompromi akun admin
          atau bug CMS tetap bisa jadi stored-XSS ke semua pengunjung tanpa sanitasi ini.
        */}
        <div className="mx-auto mt-10 max-w-3xl sm:mt-12">
          {content ? (
            <div className={PROSE} dangerouslySetInnerHTML={{ __html: sanitizeContent(content) }} />
          ) : (
            <p className="m-0 text-lg text-muted">Isi berita ini belum tersedia.</p>
          )}

          <div className="mt-14 border-t border-line pt-8 sm:mt-16">
            <p className="m-0 text-xl font-semibold text-ink">Ada pertanyaan soal PPF atau kaca film?</p>
            <p className="m-0 mt-2 text-base leading-relaxed text-muted">Ceritakan mobil Anda, tim kami bantu pilihkan produk yang cocok.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href="/quote"
                className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-7 text-base font-semibold text-white no-underline transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Minta penawaran
              </Link>
              <Link
                href="/news"
                className="inline-flex items-center gap-2 text-base font-semibold text-ink no-underline hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <ArrowLeft className="size-5" strokeWidth={1.8} aria-hidden="true" />
                Kembali ke Berita
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
