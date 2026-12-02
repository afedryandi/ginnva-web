'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/motion/Reveal';

// Fakta singkat di bawah profil. Semuanya dari teks profil resmi di bawah (Shanghai Smith Adhesive berdiri 1994 dan melayani lebih dari 110 negara;
// kaca film menolak hingga 61% panas matahari; E-Warranty hingga 10 tahun). Ubah di sini bila datanya berubah; jangan menambah angka yang belum tercatat.
const FACTS = [
  { value: '1994', label: 'Tahun berdiri produsen materialnya' },
  { value: '110+', label: 'Negara yang dilayani' },
  { value: 'Hingga 61%', label: 'Panas matahari ditolak kaca film' },
  { value: 'Hingga 10 tahun', label: 'E-Warranty resmi' },
];

export default function AboutSection() {
  // "Baca Selengkapnya" collapsible (audit SEO 2026-09-30) -- konten
  // ekstra TETAP ada di HTML awal (bukan di-mount belakangan), cuma
  // dilipat visual lewat maxHeight -- crawler/SEO checker tetap baca
  // teksnya, homepage tetap ringkas buat mata manusia. Pola sama dengan
  // accordion "read more" standar, bukan cloaking (isinya sama persis
  // untuk bot & manusia).
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* ===================== PROFIL PERUSAHAAN ===================== */}
      <section className="bg-alt py-20 sm:py-28" id="brand">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Reveal>
                <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Profil Perusahaan</h2>
                <p className="m-0 mt-3 text-base text-muted">Enterprise Introduction</p>
              </Reveal>

              <div className="mt-8 flex max-w-xl flex-col gap-5 text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
                <Reveal as="p" className="m-0" delay={90}>
                  <strong className="font-semibold text-ink">PT. Ginnva Shield Indonesia</strong> adalah distributor resmi dan perwakilan eksklusif brand Ginnva di Indonesia. Kami menghadirkan solusi <strong className="font-semibold text-ink">Paint Protection Film (PPF)</strong> dan <strong className="font-semibold text-ink">Kaca Film Mobil</strong> premium berstandar internasional yang dirancang khusus untuk menghadapi tantangan iklim tropis Indonesia.
                </Reveal>
                <Reveal as="p" className="m-0" delay={150}>
                  Menggabungkan material canggih, manufaktur presisi, dan pemahaman mendalam akan pasar lokal, kami berkomitmen menjaga estetika, kenyamanan, serta nilai investasi kendaraan premium Anda.
                </Reveal>
                {/* Konten SEO (audit 2026-09-30) -- kata "otomotif" & "premium" (dari H1
                    tersembunyi HeroSection.tsx) disisipkan di sini supaya SELALU
                    terlihat, tidak bergantung status expanded di bawah. */}
                <Reveal as="p" className="m-0" delay={210}>
                  Paint Protection Film Ginnva menggunakan TPU self-healing generasi ketiga yang memulihkan goresan halus dengan sendirinya, sementara kaca film otomotif Bi-silver Sputtering &amp; Nano-Ceramic kami menolak hingga 61% panas matahari dan memblokir 99% sinar UV — dipasang langsung oleh installer bersertifikasi di GINNVA House, PIK 2, dengan garansi resmi <strong className="font-semibold text-ink">E-Warranty</strong> hingga 10 tahun untuk seluruh lini produk premium kami.
                </Reveal>

                {/* "Baca Selengkapnya" collapsible -- teks di bawah ini TETAP ada di
                    HTML awal (lihat catatan di useState di atas), cuma dilipat
                    visual lewat maxHeight supaya homepage tetap ringkas dilihat. */}
                <div
                  id="about-more"
                  className="flex flex-col gap-5"
                  style={{
                    maxHeight: expanded ? '2000px' : '0px',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease',
                  }}
                >
                  <p className="m-0">
                    Iklim tropis Indonesia — panas matahari intens sepanjang tahun, kelembapan tinggi, dan paparan debu jalanan — adalah tantangan nyata bagi cat dan kaca kendaraan. Lapisan self-healing pada PPF kami memulihkan goresan halus akibat kerikil, sikat cuci otomatis, atau ranting pohon hanya dengan panas matahari atau air hangat, tanpa meninggalkan bekas permanen pada cat orisinal kendaraan. Kaca film kami menjaga interior tetap sejuk sekaligus melindungi kulit dan material jok dari pemudaran warna — tanpa mengganggu sinyal GPS, radio, maupun e-Toll.
                  </p>
                  <p className="m-0">
                    Setiap produk Ginnva yang beredar di Indonesia diproduksi oleh Shanghai Smith Adhesive New Material Co., Ltd. — perusahaan material perekat pertama di China yang tercatat di Bursa Efek Shanghai (kode saham 603683), berdiri sejak 1994 dan melayani lebih dari 110 negara. Riset dan pengembangan material inilah yang menjadi dasar seluruh lini produk PPF dan kaca film yang kami distribusikan secara eksklusif di Indonesia. Pemasangan dilakukan langsung oleh installer bersertifikasi di GINNVA House, PIK 2, dengan standar presisi yang sama di setiap kendaraan — mulai dari city car harian hingga kendaraan premium dan listrik.
                  </p>
                  <p className="m-0">
                    Kami juga menerbitkan E-Warranty digital untuk setiap pemasangan — mencatat data kendaraan, produk yang dipakai, tanggal pasang, dan masa berlaku garansi, yang dapat diverifikasi kapan saja lewat sistem resmi Ginnva. Bagi kami, hubungan dengan pelanggan tidak berhenti di hari pemasangan — dukungan purnajual, jaringan dealer resmi, dan tim layanan pelanggan kami tetap siap mendampingi selama masa garansi berlangsung.
                  </p>
                </div>
              </div>

              <Reveal delay={270} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/brand"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
                >
                  Tentang Kami
                </Link>
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  aria-expanded={expanded}
                  aria-controls="about-more"
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border border-ink/25 bg-transparent px-7 text-base font-semibold text-ink [font:inherit] transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
                >
                  {expanded ? 'Sembunyikan' : 'Baca selengkapnya'}
                </button>
              </Reveal>
            </div>


            <Reveal delay={120} className="flex flex-col gap-8 lg:col-span-6">
              {/* Foto gedung: bingkai landscape 16:9 (ukuran asli fotonya 1200x675) supaya tidak ada yang terpotong; garis tipis tanpa bayangan.
                  Ganti berkas di /public/image/building-image.webp bila ada foto yang lebih baru, dan pertahankan rasio 16:9. */}
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-white">
                <Image
                  src="/image/building-image.webp"
                  alt="Gedung kantor PT Ginnva Shield Indonesia"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              {/* Fakta singkat di bawah foto: dua kolom dipisah garis tipis 1px, tanpa kotak atau latar. */}
              <dl className="m-0 grid grid-cols-2 border-t border-ink/15">
                {FACTS.map(({ value, label }, i) => (
                  <div
                    key={label}
                    className={`py-5 pr-4 sm:py-6 sm:pr-6 ${i % 2 === 1 ? 'border-l border-ink/15 pl-4 sm:pl-6' : ''} ${i >= 2 ? 'border-t border-ink/15' : ''}`}
                  >
                    <dd className="m-0 text-2xl font-bold leading-tight tabular-nums tracking-tight text-ink sm:text-3xl">{value}</dd>
                    <dt className="mt-1.5 text-sm leading-snug text-muted">{label}</dt>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================== MITRA ===================== */}
      {/* Tata letak tetap seperti semula (judul di tengah, kolase logo di atas foto latar biru pucat); yang disamakan hanya gaya dengan bagian lain:
          huruf judul, warna teks, dan jarak atas-bawah. Latar dipasang lewat gaya langsung supaya aturan .cooperation lama tidak ikut menimpa jarak. */}
      <section
        className="bg-alt bg-cover bg-center py-20 sm:py-28"
        style={{ backgroundImage: `url('/image/partners-background.webp')` }}
        id="mitra"
      >
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-10 text-center sm:mb-14">
            <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Mitra</h2>
            <p className="m-0 mt-3 text-base text-muted">Partners</p>
          </Reveal>
          <Reveal delay={120}>
            <Image
              src="/image/partners.webp"
              alt="Logo mitra Ginnva: CRRC, COMAC, Airbus, BYD, NIO, Geely, SAIC, Li Auto, Chery, Huawei, Xiaomi, Honor, vivo, BOE, OPPO, TCL, Tianma, CATL, SVOLT, CALB, AVIC, EVE, Gotion, Sunwoda, SCC, dan Ganfeng Lithium"
              width={1653}
              height={563}
              sizes="(max-width: 1024px) 100vw, 1000px"
              className="mx-auto block h-auto w-full max-w-[1000px]"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
