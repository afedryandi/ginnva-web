import React from 'react';
import Image from 'next/image';
import Reveal from '@/components/motion/Reveal';
import HonorGrid from './HonorGrid';

// Data Array untuk Penghargaan (Honor Grid).
// Caption dibaca langsung dari isi tiap sertifikat (nama resmi & penerbit).
const HONOR_IMAGES = [
  { src: '/image/certification/certification-1.webp', caption: 'FSC Chain of Custody Certification — Bureau Veritas' },
  { src: '/image/certification/certification-2.webp', caption: 'China Automotive Aftermarket TOP100 List 2024' },
  { src: '/image/certification/certification-3.webp', caption: 'Drafting Unit — Standar Teknis Pemasangan Kaca Film Otomotif (T/CADCC 006-2025)' },
  { src: '/image/certification/certification-4.webp', caption: '5G Commercial Industry Alliance — Excellent National Brand' },
  { src: '/image/certification/certification-5.webp', caption: 'Shanghai Science & Technology "Little Giant" Enterprise (2014)' },
  { src: '/image/certification/certification-6.webp', caption: 'Sertifikasi Sistem Manajemen ISO — DZCC (Akreditasi IAS/IAF)' },
  { src: '/image/certification/certification-7.webp', caption: 'Shanghai Specialized, Refined, Distinctive & Innovative (SRDI) Enterprise (2014)' },
  { src: '/image/certification/certification-8.webp', caption: 'ASWORLD 2024 Recommended Brand Award' },
  { src: '/image/certification/certification-9.webp', caption: 'Drafting Unit — Standar Pemasangan Film Pelindung Cat Otomotif (CADCC)' },
  { src: '/image/certification/certification-10.webp', caption: 'Sertifikat Peringkat Pemasok Produk Otomotif — Bintang 5' },
  { src: '/image/certification/certification-11.webp', caption: 'China Automotive Aftermarket TOP100 List 2023' },
  { src: '/image/certification/certification-12.webp', caption: 'National High-Tech Enterprise Certificate' },
];

export default function BrandHonor() {
  return (
    <>
      {/* ===================== MITRA UTAMA ===================== */}
            <section className="bg-white py-20 sm:py-28" aria-labelledby="brand-partners-title">
              <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
                {/* Susunan asli dipertahankan: judul di tengah, lalu kolase logo tanpa bingkai (lebar maksimal 1000px). Yang berubah hanya gaya huruf,
                    warna, dan jarak supaya serasi dengan section lain. */}
                <Reveal className="mb-10 text-center sm:mb-14">
                  <h2 id="brand-partners-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Mitra Utama</h2>
                  <p className="m-0 mt-3 text-base text-muted">Key Partners</p>
                </Reveal>

                {/* Kolase logo: /public/image/partners.webp (1653x563). Ganti berkasnya bila daftar mitra berubah, dan perbarui alt dengan nama yang sama. */}
                <Reveal delay={120}>
                  <Image
                    src="/image/partners.webp"
                    alt="Logo mitra utama: CRRC, COMAC, Airbus, BYD, NIO, Geely, SAIC, Li Auto, Chery, Huawei, Xiaomi, Honor, vivo, BOE, OPPO, TCL, Tianma, CATL, SVOLT, CALB, AVIC, EVE, Gotion, Sunwoda, SCC, dan Ganfeng Lithium"
                    width={1653}
                    height={563}
                    sizes="(max-width: 1024px) 100vw, 1000px"
                    className="mx-auto block h-auto w-full max-w-[1000px]"
                  />
                </Reveal>
              </div>
            </section>
      
            {/* ===================== PENGHARGAAN ===================== */}
            <section className="bg-alt py-20 sm:py-28" aria-labelledby="brand-honor-title">
              <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
                <Reveal className="mb-10 text-center sm:mb-14">
                  <h2 id="brand-honor-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Penghargaan Perusahaan</h2>
                  <p className="m-0 mt-3 text-base text-muted">Enterprise Honor</p>
                </Reveal>
                <HonorGrid items={HONOR_IMAGES} />
              </div>
            </section>
    </>
  );
}