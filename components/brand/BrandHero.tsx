import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

// Tiga fakta di dasar hero, semuanya dari profil resmi (lihat juga FACTS di components/home/AboutSection.tsx): Shanghai Smith Adhesive berdiri 1994 dan
// melayani lebih dari 110 negara; E-Warranty resmi hingga 10 tahun. Jangan menambah angka yang belum tercatat.
const FACTS = [
  { value: '1994', label: 'Produsen material berdiri' },
  { value: '110+', label: 'Negara yang dilayani' },
  { value: 'Hingga 10 tahun', label: 'E-Warranty resmi' },
];

// Hero halaman Tentang Ginnva. Navbar di halaman ini transparan dengan logo putih (lihat Header.tsx), jadi foto diberi lapisan gelap netral
// di atas dan bawah supaya teks putih tetap terbaca. Foto gedung berukuran 1200x675 (/public/image/building-image.webp); bila ada foto
// yang lebih besar, ganti berkasnya dan pertahankan nama yang sama.
export default function BrandHero() {
  return (
    <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-neutral-950 text-white">
      <Image
        src="/image/building-image.webp"
        alt="Gedung kantor PT Ginnva Shield Indonesia"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/35 to-black/45" />

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-8 pt-40 sm:px-8 sm:pb-10 lg:px-10">
        <Reveal>
          {/* Judul ini juga H1 untuk SEO; bagian sr-only melengkapi judul halaman tanpa memperpanjang tampilan. */}
          <h1 className="m-0 max-w-3xl text-5xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            Tentang Ginnva
            <span className="sr-only"> — Brand PPF &amp; Kaca Film Premium</span>
          </h1>
          <p className="m-0 mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Distributor resmi dan perwakilan eksklusif brand Ginnva di Indonesia. Pemasangan dikerjakan installer bersertifikasi di GINNVA House, PIK 2.
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <a
            href="#profil-perusahaan"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Baca profil perusahaan
            <ArrowDownRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:translate-y-0.5" strokeWidth={1.8} aria-hidden="true" />
          </a>
          <Link
            href="/quote"
            className="inline-flex h-12 items-center justify-center text-base font-semibold text-white underline decoration-white/40 decoration-1 underline-offset-8 transition-[text-decoration-color] hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Minta penawaran
          </Link>
        </Reveal>

        <dl className="m-0 mt-12 grid grid-cols-3 border-t border-white/25 sm:mt-14">
          {FACTS.map(({ value, label }, i) => (
            <div key={label} className={`py-5 pr-3 sm:pr-6 ${i > 0 ? 'border-l border-white/25 pl-3 sm:pl-6' : ''}`}>
              <dd className="m-0 text-lg font-bold leading-tight tabular-nums sm:text-3xl">{value}</dd>
              <dt className="mt-1 text-xs leading-snug text-white/70 sm:text-sm">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
