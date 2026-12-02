import React from 'react';
import Reveal from '@/components/motion/Reveal';

// Linimasa produsen material di balik brand Ginnva (Shanghai Smith Adhesive). Urutannya kronologis; item terakhir (kedatangan di Indonesia)
// diberi penanda merah karena itulah titik temu cerita ini dengan pembaca situs. Tambah atau ubah tahun di sini saja.
const TIMELINE_DATA = [
  { year: '1989', body: 'Pendiri Ginnva memulai bisnis di Shantou, China.' },
  { year: '1994', body: 'Guangdong Ginnva resmi didirikan.' },
  { year: '1995', body: 'Ginnva mengembangkan 10 lini produksi.' },
  { year: '2006', body: 'Kantor Pusat Shanghai didirikan.' },
  { year: '2008', body: 'Ekspansi ke industri elektronik konsumen.' },
  { year: '2010', body: 'Transformasi perusahaan berteknologi tinggi.' },
  { year: '2017', body: 'Tercatat di bursa saham Shanghai (SSE: 603683).' },
  { year: '2018', body: 'Basis produksi di Suzhou beroperasi sepenuhnya.' },
  { year: '2022', body: 'Transformasi bisnis berbasis digital dan AI.' },
  { year: '2023', body: 'Divisi optik didirikan.' },
  { year: '2024', body: 'Pabrik smart digital di Sichuan beroperasi.' },
  { year: '2025', body: 'Anak usaha baru di bidang electronic skin & tactile sensing didirikan.' },
  { year: '2026', body: 'Ekspansi ke Indonesia (Jakarta), fokus di bidang otomotif.' },
];

export default function BrandTimeline() {
  const lastIndex = TIMELINE_DATA.length - 1;

  return (
    <section className="bg-alt py-20 sm:py-28" aria-labelledby="brand-timeline-title">
      <div className="mx-auto grid w-full max-w-[1320px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
        {/* Judul menempel di kiri selama linimasa di kanan digulir (hanya di layar lebar). */}
        <Reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="brand-timeline-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
              Perjalanan Pertumbuhan Berbasis Inovasi
            </h2>
            <p className="m-0 mt-3 text-base text-muted">Innovation-Driven Growth</p>
            <p className="m-0 mt-6 max-w-sm text-base leading-relaxed text-muted">
              Dari usaha kecil di Shantou pada 1989 hingga hadir di Indonesia pada 2026: perjalanan produsen material di balik brand Ginnva.
            </p>
          </div>
        </Reveal>

        <ol className="m-0 list-none p-0 lg:col-span-8">
          {TIMELINE_DATA.map((item, index) => {
            const isLast = index === lastIndex;
            return (
              <Reveal as="li" key={item.year} delay={(index % 4) * 60} className="relative m-0 border-l border-ink/20 pb-8 pl-7 last:pb-0 sm:pl-9">
                {/* Titik di garis: abu-abu tua untuk tahun biasa, merah untuk tahun terakhir. */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[5px] top-[0.55rem] size-2.5 rounded-full ${isLast ? 'bg-accent' : 'bg-ink/40'}`}
                />
                <div className="grid gap-1 sm:grid-cols-[6rem_1fr] sm:gap-6">
                  <p className={`m-0 text-xl font-bold leading-snug tabular-nums sm:text-2xl ${isLast ? 'text-accent' : 'text-ink'}`}>{item.year}</p>
                  <p className="m-0 max-w-xl pt-0.5 text-base leading-relaxed text-muted sm:pt-1.5 sm:text-lg">{item.body}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
