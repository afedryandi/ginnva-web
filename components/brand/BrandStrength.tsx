import React from 'react';
import { Info } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

// Teknologi inti dan angka R&D berasal dari Ginnva China (Shanghai Smith Adhesive), bukan data PT Ginnva Shield Indonesia. Ubah di sini bila
// prinsipal memberi angka baru; jangan menambah angka yang belum tercatat.
const CORE_TECHNOLOGIES = [
  'Desain struktur spasial polimer',
  'Desain struktur silang',
  'Teknologi polimerisasi multi-komponen',
  'Teknologi biodegradasi',
  'Teknologi pelapisan presisi',
];

const RD_STATS = [
  { value: '158', label: 'Sertifikasi industri' },
  { value: '100', label: 'Paten proprietary' },
  { value: '120', label: 'Personel R&D' },
  { value: '350', label: 'Peralatan canggih' },
];

// Manufaktur: kapasitas dan angka dari Ginnva China, sama seperti data R&D di atas. Kapasitas perekat industri (600 juta m²) tampil di tabel,
// jadi tidak diulang di baris angka.
const PRODUCTION_CAPACITY: [label: string, value: string][] = [
  ['Perekat industri', '600 juta m²'],
  ['Perekat elektronik', '170 juta m²'],
  ['Perekat optik', '150 juta m²'],
  ['Perekat', '50.000 ton'],
];

const MANUFACTURING_STATS = [
  { value: '4', suffix: '', label: 'Basis produksi' },
  { value: '350', suffix: '+', label: 'Instrumen pengujian' },
  { value: '100', suffix: '+', label: 'Pengendalian kualitas' },
];

export default function BrandStrength() {
  return (
    <>
      {/* ===================== KEKUATAN R&D ===================== */}
      <section className="bg-white py-20 sm:py-28" aria-labelledby="brand-rd-title">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <h2 id="brand-rd-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
                Kekuatan Riset &amp; Pengembangan
              </h2>
              <p className="m-0 mt-3 text-base text-muted">Research and Development Strength</p>
              <p className="m-0 mt-5 flex items-start gap-2 text-sm text-muted">
                <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                Data berikut merupakan informasi dari Ginnva China.
              </p>
              <p className="m-0 mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
                Ginnva memiliki kapabilitas dibagian Riset dan Pengembangan (Research &amp; Development) yang tangguh, dengan keahlian teknis mendalam yang dibangun melalui kolaborasi industri, akademik, dan penelitian selama bertahun-tahun.
              </p>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-6">
              <h3 className="m-0 mb-4 text-base font-semibold text-ink">Teknologi inti kami mencakup</h3>
              <ul className="m-0 list-none border-t border-line p-0">
                {CORE_TECHNOLOGIES.map((tech) => (
                  <li key={tech} className="m-0 border-b border-line py-3.5 text-base text-ink sm:py-4 sm:text-lg">
                    {tech}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal as="dl" delay={80} className="m-0 mt-14 grid grid-cols-2 border-t border-ink/15 sm:mt-20 lg:grid-cols-4">
            {RD_STATS.map(({ value, label }, i) => (
              <div
                key={label}
                className={`py-6 pr-4 sm:py-8 sm:pr-6 ${i % 2 === 1 ? 'border-l border-ink/15 pl-4 sm:pl-6' : ''} ${i >= 2 ? 'border-t border-ink/15 lg:border-t-0' : ''} ${
                  i >= 1 ? 'lg:border-l lg:border-ink/15 lg:pl-8' : ''
                }`}
              >
                <dd className="m-0 text-4xl font-bold leading-none tabular-nums tracking-tight text-ink sm:text-5xl">
                  {value}
                  <span className="text-accent">+</span>
                </dd>
                <dt className="mt-3 text-sm text-muted sm:text-base">{label}</dt>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ===================== KEKUATAN MANUFAKTUR CERDAS ===================== */}
      <section className="bg-alt py-20 sm:py-28" aria-labelledby="brand-manufacturing-title">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <h2 id="brand-manufacturing-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
                Kekuatan Manufaktur Cerdas
              </h2>
              <p className="m-0 mt-3 text-base text-muted">Intelligent Strength</p>
              <p className="m-0 mt-5 flex items-start gap-2 text-sm text-muted">
                <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                Data berikut merupakan informasi dari Ginnva China.
              </p>
              <p className="m-0 mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
                Ginnva memiliki 4 basis produksi yang tersebar di Suzhou, Quzhou, Chuzhou, dan Neijiang. Fasilitas produksi ini dilengkapi dengan robot dan teknologi kecerdasan buatan untuk inspeksi kualitas, logistik, dan perakitan. Menjadikan Ginnva sebagai salah satu produsen material perekat fungsional dengan infrastruktur manufaktur paling modern di industri.
              </p>
            </Reveal>

            {/* Kapasitas produksi dipindah dari kalimat penutup paragraf ke tabel supaya angkanya bisa dibandingkan sekilas. */}
            <Reveal delay={120} className="lg:col-span-6">
              <h3 className="m-0 mb-4 text-base font-semibold text-ink">Kapasitas produksi</h3>
              <dl className="m-0 border-t border-line">
                {PRODUCTION_CAPACITY.map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5 sm:py-4">
                    <dt className="text-base text-muted sm:text-lg">{label}</dt>
                    <dd className="m-0 text-right text-base font-semibold tabular-nums text-ink sm:text-lg">{value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal as="dl" delay={80} className="m-0 mt-14 grid grid-cols-3 border-t border-ink/15 sm:mt-20">
            {MANUFACTURING_STATS.map(({ value, suffix, label }, i) => (
              <div key={label} className={`py-6 pr-3 sm:py-8 sm:pr-6 ${i > 0 ? 'border-l border-ink/15 pl-3 sm:pl-8' : ''}`}>
                <dd className="m-0 text-4xl font-bold leading-none tabular-nums tracking-tight text-ink sm:text-5xl">
                  {value}
                  {suffix ? <span className="text-accent">{suffix}</span> : null}
                </dd>
                <dt className="mt-3 text-sm leading-snug text-muted sm:text-base">{label}</dt>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}