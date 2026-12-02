// components/layout/Footer.tsx
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { GINNVA_PRODUCTS } from '@/config/site';

// api.whatsapp.com (bukan wa.me, audit 2026-09-30) -- lihat catatan di ChatWidget.tsx.
const WA_URL = 'https://api.whatsapp.com/send?phone=628118681678';

const SOCIAL_ITEMS = [
  { label: 'Instagram', url: 'https://www.instagram.com/ginnva.id' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@ginnva.id' },
  { label: 'Facebook', url: 'https://www.facebook.com/ginnvaid' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/ginnva-indonesia' },
];

// Ikon sosial memakai SVG sendiri (lucide-react tidak lagi menyediakan ikon merek).
function SocialIcon({ label }: { label: string }) {
  if (label === 'Instagram') {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (label === 'TikTok') {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <path d="M14.5 3h2.6c.3 1.9 1.6 3.4 3.6 3.8v2.7c-1.4 0-2.7-.4-3.8-1.2v6.3c0 3.2-2.6 5.4-5.5 5.4-3 0-5.5-2.3-5.5-5.4 0-3 2.6-5.3 5.6-5.3.3 0 .6 0 .9.1v2.8a2.8 2.8 0 0 0-.9-.1c-1.5 0-2.7 1.2-2.7 2.5s1.2 2.6 2.7 2.6c1.6 0 2.8-1.2 2.8-2.6V3z" />
      </svg>
    );
  }
  if (label === 'Facebook') {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.8h2.6l.4-3h-3v-1.9c0-.9.2-1.5 1.5-1.5h1.6V4.1C15.9 4 15 4 14 4c-2.4 0-4 1.5-4 4.2v2h-2.6v3H10V21h3.5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
      <path d="M4.9 3.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM3.3 8.9h3.2V20H3.3V8.9zM9.6 8.9h3.1v1.5h.04c.43-.8 1.5-1.7 3.1-1.7 3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20H9.6V8.9z" />
    </svg>
  );
}

const LINK_CLASS =
  'inline-flex min-h-9 items-center text-[15px] text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// Footer gelap bergaya editorial: ajakan konsultasi di atas, empat kolom tautan yang dipisah garis tipis 1px, lalu baris hak cipta.
// Kode QR sosmed lama dibuang (di komputer pun tautan langsung lebih cepat); semua tautan dan nomor tetap sama. Tidak memakai kelas CSS lama (.footer, .foot-*).
export default function Footer() {
  return (
    <footer id="site-footer" className="bg-neutral-950 text-white">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-8 border-b border-white/15 py-14 sm:py-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 className="m-0 text-3xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-4xl">Ceritakan mobil Anda, kami bantu pilihkan.</h2>
            <p className="m-0 mt-3 text-base text-white/65">Pemasangan dikerjakan installer bersertifikasi di GINNVA House, PIK 2.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/quote"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Minta penawaran
            </Link>
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-7 text-base font-semibold text-white transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image src="/image/contact/whatsapp.png" alt="" width={20} height={20} className="size-5" />
              0811 8681 678
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-14 lg:grid-cols-12 lg:gap-x-10">
          <nav aria-label="Tentang" className="lg:col-span-3">
            <h3 className="m-0 mb-3 text-base font-semibold text-white">Tentang</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {[
                ['Profil Brand', '/brand'],
                ['Galeri Pemasangan', '/case'],
                ['Berita', '/news'],
                ['Karier', '/karier'],
                ['Kontak', '/contact'],
              ].map(([label, href]) => (
                <li key={href} className="m-0">
                  <Link href={href} className={LINK_CLASS}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Produk" className="lg:col-span-3">
            <h3 className="m-0 mb-3 text-base font-semibold text-white">Produk</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {GINNVA_PRODUCTS.map((p) => (
                <li key={p.id} className="m-0">
                  <Link href={`/product/${p.slug}`} className={LINK_CLASS}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Layanan" className="lg:col-span-3">
            <h3 className="m-0 mb-3 text-base font-semibold text-white">Layanan</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {[
                ['Cek Garansi', '/warranty'],
                ['Lokasi Dealer', '/dealers'],
                ['Minta Penawaran', '/quote'],
                ['Kemitraan', '/kemitraan'],
              ].map(([label, href]) => (
                <li key={href} className="m-0">
                  <Link href={href} className={LINK_CLASS}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h3 className="m-0 mb-3 text-base font-semibold text-white">Ikuti kami</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {SOCIAL_ITEMS.map((item) => (
                <li key={item.label} className="m-0">
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className={`${LINK_CLASS} group gap-2.5`}>
                    <SocialIcon label={item.label} />
                    {item.label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" strokeWidth={1.8} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/15 py-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 PT. Ginnva Shield Indonesia</span>
          <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0">
            {[
              ['Kontak', '/contact'],
              ['Pernyataan Hukum', '/legal'],
              ['Kebijakan Privasi', '/privacy'],
            ].map(([label, href]) => (
              <li key={href} className="m-0">
                <Link href={href} className="inline-flex min-h-9 items-center transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
