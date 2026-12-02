'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';
import BrandHero from './BrandHero';

// Foto kantor dengan cadangan bila berkasnya belum ada: kotak abu netral berisi ikon dan keterangan, bukan gambar rusak.
function BuildingPhoto({ src, alt, label }: { src: string; alt: string; label: string }) {
  const [errored, setErrored] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-alt">
      {!errored ? (
        <Image src={src} alt={alt} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" onError={() => setErrored(true)} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-2">
          <ImageOff className="size-8" strokeWidth={1.4} aria-hidden="true" />
          <span>{label}</span>
          <span className="text-xs">Foto segera diperbarui</span>
        </div>
      )}
    </div>
  );
}

type Spec = [label: string, value: string];

// Satu kartu entitas (Indonesia atau China): foto, nama, tabel fakta singkat, lalu uraian. Fakta di tabel diambil dari teks uraian di bawahnya
// (tahun berdiri, bursa, jumlah negara, lokasi pemasangan, masa E-Warranty); jangan menambah angka yang belum tertulis di sana.
function EntityCard({
  photo,
  tag,
  title,
  note,
  specs,
  children,
  delay,
}: {
  photo: { src: string; alt: string; label: string };
  tag: string;
  title: string;
  note?: string;
  specs: Spec[];
  children: React.ReactNode;
  delay: number;
}) {
  return (
    // Di layar lebar kedua kartu berbagi empat baris grid yang sama (subgrid): foto, judul, tabel, uraian. Dengan begitu garis tabel kiri dan kanan
    // selalu sejajar, walau judul salah satunya lebih panjang atau punya baris catatan tambahan.
    <Reveal as="article" delay={delay} className="max-lg:flex max-lg:flex-col lg:row-span-4 lg:grid lg:grid-rows-subgrid">
      <BuildingPhoto {...photo} />

      <div className="mt-7">
        <p className="m-0 text-sm font-semibold text-accent">{tag}</p>
        <h3 className="m-0 mt-1.5 text-2xl font-bold leading-snug tracking-tight text-ink">{title}</h3>
        {note ? <p className="m-0 mt-1 text-sm tabular-nums text-muted-2">{note}</p> : null}
      </div>

      <dl className="m-0 mt-6 w-full self-start border-t border-line">
        {specs.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-3 text-sm">
            <dt className="text-muted">{label}</dt>
            <dd className="m-0 font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-col gap-4 text-base leading-relaxed text-muted [&_strong]:font-semibold [&_strong]:text-ink">{children}</div>
    </Reveal>
  );
}

export default function BrandIntro() {
  return (
    <>
      {/* ===================== HERO ===================== */}
      {/* H1 halaman (sinyal SEO sejak audit 2026-09-30) kini ada di BrandHero; "Profil Perusahaan" di bawah tetap h2. */}
      <BrandHero />

      {/* ===================== PROFIL PERUSAHAAN ===================== */}
      <section className="scroll-mt-16 bg-white py-20 sm:py-28" id="profil-perusahaan">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-12 sm:mb-16">
            <h2 className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">Profil Perusahaan</h2>
            <p className="m-0 mt-3 text-base text-muted">Enterprise Introduction</p>
          </Reveal>

          {/* ── Dua entitas: perwakilan di Indonesia dan produsen di China ───── */}
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-0">
            <EntityCard
              delay={0}
              photo={{ src: '/image/building-image.webp', alt: 'Gedung PT. Ginnva Shield Indonesia', label: 'Foto gedung Ginnva Indonesia' }}
              tag="Ginnva Indonesia"
              title="PT. Ginnva Shield Indonesia"
              specs={[
                ['Peran', 'Distributor resmi dan perwakilan eksklusif'],
                ['Pemasangan', 'GINNVA House, PIK 2'],
                ['Garansi', 'E-Warranty hingga 10 tahun'],
              ]}
            >
              <p className="m-0">
                PT. Ginnva Shield Indonesia adalah distributor resmi dan perwakilan eksklusif brand Ginnva di Indonesia. Kami menghadirkan solusi <strong>Paint Protection Film (PPF)</strong> dan <strong>Kaca Film Mobil</strong> premium berstandar internasional yang dirancang untuk performa, daya tahan, dan estetika.
              </p>
              <p className="m-0">
                Dikembangkan dengan material canggih dan inovasi mutakhir, produk kami dirancang khusus untuk menghadapi iklim tropis Indonesia, memberikan penolakan panas yang optimal, perlindungan terhadap sinar UV, serta ketahanan jangka panjang terhadap goresan, noda, dan kerusakan lingkungan.
              </p>
              <p className="m-0">
                Kami bermitra dengan para profesional otomotif, dealer, dan pemilik kendaraan premium di seluruh Indonesia untuk menghadirkan kualitas yang konsisten dan hasil yang unggul, menggabungkan keahlian internasional dengan pemahaman mendalam terhadap pasar lokal.
              </p>
            </EntityCard>

            <EntityCard
              delay={120}
              photo={{ src: '/image/building-china.webp', alt: 'Kantor Pusat Ginnva China', label: 'Foto gedung Ginnva China' }}
              tag="Ginnva China"
              title="Shanghai Smith Adhesive New Material Co., Ltd."
              note="SSE: 603683"
              specs={[
                ['Berdiri', '1994'],
                ['Tercatat di bursa', 'Bursa Efek Shanghai, 2017'],
                ['Jangkauan', 'Lebih dari 110 negara'],
              ]}
            >
              <p className="m-0">
                Perusahaan material perekat pertama di China yang tercatat di bursa saham, berdiri sejak tahun <strong>1994</strong> dan resmi terdaftar di <strong>Bursa Efek Shanghai (SSE)</strong> pada tahun <strong>2017</strong> dengan kode saham <strong>603683</strong>.
              </p>
              <p className="m-0">
                Bisnis Ginnva China mencakup tiga bidang utama: <strong>material perekat industri</strong>, <strong>material perekat elektronik</strong>, dan <strong>material film fungsional</strong>. Produknya diaplikasikan di industri otomotif (PPF, Kaca Film, dan Color Change Film), konstruksi &amp; dekorasi, baterai kendaraan listrik, serta layar sentuh.
              </p>
              <p className="m-0">
                Dengan komitmen pada inovasi teknologi, Ginnva China melayani lebih dari <strong>110 negara</strong> di seluruh dunia melalui kolaborasi riset bersama pelanggan industri terkemuka.
              </p>
            </EntityCard>
          </div>

          {/* ── Penunjukan resmi: pernyataan yang menghubungkan kedua entitas ─── */}
          <Reveal className="mx-auto mt-16 max-w-3xl border-y border-line py-8 text-center sm:mt-20 sm:py-10">
            <p className="m-0 text-lg leading-relaxed text-ink sm:text-xl sm:leading-9">
              Sebagai bentuk kepercayaan dan ekspansi global, Shanghai Smith Adhesive New Material Co., Ltd. secara resmi menunjuk <strong className="font-semibold">PT. Ginnva Shield Indonesia</strong> sebagai mitra dan perwakilan eksklusif di Indonesia untuk memasarkan serta mendistribusikan produk film otomotif bermerek <strong className="font-semibold">Ginnva</strong>.
            </p>
          </Reveal>

          {/* Konten SEO (audit 2026-09-30, "butuh 800 kata supaya SEO maksimal") --
              narasi penutup yang melengkapi cerita perusahaan sebelum masuk ke linimasa. Teks tidak diubah; hanya tampilannya
              (rata kiri, lebar baris dibatasi supaya nyaman dibaca). */}
          <Reveal className="mx-auto mt-14 flex max-w-3xl flex-col gap-5 text-base leading-[1.85] text-muted sm:mt-16 [&_strong]:font-semibold [&_strong]:text-ink">
            <p className="m-0">
              Lebih jauh tentang bagaimana status ini berjalan di lapangan: perwakilan eksklusif bukan sekadar label distribusi — setiap batch Paint Protection Film dan kaca film yang beredar di Indonesia melalui jalur resmi PT. Ginnva Shield Indonesia diproduksi dan diuji dengan standar kontrol kualitas yang sama dengan yang berlaku di fasilitas produksi Shanghai Smith Adhesive. Dukungan riset dan pengembangan material langsung dari prinsipal di China memungkinkan kami menghadirkan teknologi terbaru — mulai dari TPU self-healing generasi ketiga untuk PPF, hingga Bi-silver Sputtering dan Nano-Ceramic untuk kaca film — tanpa jeda distribusi yang panjang seperti produk yang masuk lewat jalur tidak resmi.
            </p>
            <p className="m-0">
              Kami memahami bahwa PPF dan kaca film bukan produk yang dibeli setiap tahun — keputusan memasang film pada kendaraan biasanya berlaku untuk jangka waktu lama, bahkan sepanjang masa pakai kendaraan itu sendiri. Karena itu, seluruh proses pemasangan Ginnva dilakukan oleh installer terlatih di fasilitas kami sendiri, GINNVA House di PIK 2, bukan diserahkan ke pihak ketiga yang tidak terverifikasi. Konsistensi hasil pemasangan — presisi potongan, kerapian tepi, dan kebersihan permukaan sebelum film ditempel — adalah faktor yang paling menentukan usia pakai produk, sebesar apa pun kualitas material film itu sendiri.
            </p>
            <p className="m-0">
              Komitmen ini yang mendasari sistem garansi resmi Ginnva: setiap kendaraan yang dipasangi produk kami mendapat <strong>E-Warranty</strong> digital yang tercatat di sistem pusat, bisa diverifikasi kapan saja, dan mencakup perlindungan hingga 10 tahun untuk kaca film serta 8 tahun untuk PPF. Sepanjang perjalanan kami di Indonesia, filosofi yang kami pegang tetap sama — menghadirkan teknologi proteksi kendaraan kelas dunia, dengan layanan dan tanggung jawab purnajual yang benar-benar bisa dipertanggungjawabkan di lapangan.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
