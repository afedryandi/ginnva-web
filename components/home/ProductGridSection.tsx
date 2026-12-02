import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GINNVA_PRODUCTS } from '@/config/site';
import Reveal from '@/components/motion/Reveal';
import { PRODUCT_SPECS } from './productSpecs';

// api.whatsapp.com (bukan wa.me, audit 2026-09-30) -- lihat catatan di ChatWidget.tsx.
const WA_URL = `https://api.whatsapp.com/send?phone=628118681678&text=${encodeURIComponent('Halo, saya ingin bertanya lebih lanjut tentang produk Ginnva.')}`;

// Kartu produk bergaya editorial: foto tajam di atas, garis tipis 1px, lalu nama dan tabel spesifikasi kecil. Tanpa bayangan, tanpa efek miring atau
// kilau (efek lama dibuang karena berat di perangkat sedang dan tidak membantu membandingkan produk). Hover hanya memperbesar foto sedikit dan
// menebalkan garis tepi.
export default function ProductGridSection() {
  return (
    <section id="product-grid" className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
      <Reveal className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Produk Kami</h2>
          <p className="m-0 mt-3 text-base text-muted">Our Products — 2026 Series</p>
        </div>
        <Link
          href="/product"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-ink/30 decoration-1 underline-offset-8 transition-[text-decoration-color] hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Lihat semua produk
          <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {GINNVA_PRODUCTS.map((p, i) => (
          <Reveal key={p.id} delay={i * 60} className="h-full">
            <Link
              href={`/product/${p.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors duration-200 hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <div className="relative aspect-4/3 overflow-hidden bg-alt">
                {/* Gambar dekoratif: namanya sudah dibaca dari judul kartu. */}
                <Image
                  src={p.img}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                />
                {p.comingSoon ? (
                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">Segera hadir</span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                {/* Jenis produk ditulis kapital di data; di sini dibaca sebagai kalimat biasa. */}
                <p className="m-0 text-sm capitalize text-muted">{p.sub.toLowerCase()}</p>
                <h3 className="m-0 mt-1 text-xl font-bold leading-tight tracking-tight text-ink">{p.name}</h3>

                {PRODUCT_SPECS[p.slug]?.summary.length ? (
                  <dl className="m-0 mt-5 border-t border-line">
                    {PRODUCT_SPECS[p.slug].summary.map(([label, value]) => (
                      <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm">
                        <dt className="text-muted">{label}</dt>
                        <dd className="m-0 text-right font-semibold tabular-nums text-ink">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-accent">
                  {p.comingSoon ? 'Pelajari' : 'Lihat spesifikasi'}
                  <ArrowUpRight className="size-4 transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* Ajakan konsultasi: tombol lama "Selengkapnya" tetap ke WhatsApp, kini diberi nama yang jelas. */}
      <Reveal delay={200} className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 sm:mt-14 sm:flex-row sm:items-center">
        <p className="m-0 max-w-md text-base text-muted">Belum yakin cocok yang mana? Ceritakan kendaraan Anda, kami bantu pilihkan.</p>
        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
        >
          Tanya lewat WhatsApp
        </a>
      </Reveal>
    </section>
  );
}
