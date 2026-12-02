import React from 'react';
import Reveal from '@/components/motion/Reveal';

interface SpecRow {
  label: string;
  values: string[]; // Kontrak data menggunakan array string dinamis
}

interface SpecsProps {
  columns: string[];
  rows: SpecRow[];
  // Tabel lebar dengan banyak kolom (mis. /ppf): teks sel tidak dipotong ke baris baru, jadi tabel tidak menjadi terlalu
  // tinggi. Halaman lain memakai tampilan standar.
  compact?: boolean;
}

// Teks sel boleh berisi "\n" untuk baris baru (mis. "VLT%\n(Visible Light Transmittance)").
function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <span key={i} className="block">
          {line}
        </span>
      ))}
    </>
  );
}

// Tabel spesifikasi: garis tipis, angka rata tengah dengan lebar seragam, kolom pertama menempel saat tabel digeser di layar sempit.
export default function ProductSpecs({ columns, rows, compact = false }: SpecsProps) {
  const nowrap = compact ? 'whitespace-nowrap' : '';

  return (
    <section id="spesifikasi" className="scroll-mt-16 bg-alt py-16 sm:py-24" aria-labelledby="product-specs-title">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <Reveal className="mb-8 sm:mb-12">
          <h2 id="product-specs-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            Spesifikasi Teknis
          </h2>
          <p className="m-0 mt-3 text-base text-muted">Technical Specifications</p>
        </Reveal>

        <Reveal delay={100}>
          <div className="overflow-x-auto rounded-xl border border-line bg-white" tabIndex={0} role="region" aria-label="Tabel spesifikasi teknis, geser ke samping bila terpotong">
            <table className={`w-full border-collapse text-left ${compact ? 'min-w-[900px]' : 'min-w-[640px]'}`}>
              <thead>
                <tr className="border-b border-ink/15">
                  {columns.map((col, idx) => (
                    <th
                      key={idx}
                      scope="col"
                      className={`px-4 py-4 align-bottom text-sm font-medium leading-snug text-muted ${idx === 0 ? 'sticky left-0 bg-white text-left' : 'text-center'} ${nowrap}`}
                    >
                      <Lines text={col} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx} className="border-b border-line last:border-b-0">
                    <th scope="row" className={`sticky left-0 bg-white px-4 py-4 text-left text-base font-semibold text-ink ${nowrap}`}>
                      {row.label}
                    </th>
                    {row.values?.map((val, vIdx) => (
                      <td key={vIdx} className={`px-4 py-4 text-center align-middle text-base leading-snug tabular-nums text-ink/85 ${nowrap}`}>
                        <Lines text={val} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
