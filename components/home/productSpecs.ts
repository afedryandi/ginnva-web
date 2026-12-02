// Spesifikasi produk untuk beranda, dipakai bersama oleh kartu "Produk Kami" (ringkasan) dan panel "Kenali lebih dekat" (rinci).
// Semuanya diambil dari deskripsi resmi di config/site.ts. Jangan menambah angka (mikron, IRR/VLT, dst.) yang belum tercatat di katalog;
// ubah di sini bila spesifikasi berubah. Produk yang tidak terdaftar tampil tanpa tabel.
export type SpecRow = [label: string, value: string];

export interface ProductSpecs {
  /** Dua baris untuk kartu: cukup untuk membandingkan sekilas. */
  summary: SpecRow[];
  /** Baris lengkap untuk panel rinci. */
  detail: SpecRow[];
}

export const PRODUCT_SPECS: Record<string, ProductSpecs> = {
  'kaca-film-mobil': {
    summary: [
      ['Blokir UV', 'Hingga 99%'],
      ['Garansi', '8–10 tahun'],
    ],
    detail: [
      ['Seri', 'Bi-silver Sputtering, Nano-Ceramic'],
      ['Garansi', 'Bi-silver 10 tahun, Nano-Ceramic 8 tahun'],
      ['Blokir UV', 'Hingga 99%'],
      ['Sinyal', 'GPS dan e-Toll tidak terganggu'],
    ],
  },
  'film-pelindung-cat': {
    summary: [
      ['Lapisan', 'Self-healing'],
      ['Garansi', 'Hingga 10 tahun'],
    ],
    detail: [
      ['Bahan', '100% Polycaprolactone TPU Generasi 3'],
      ['Seri', 'Black, Orange, dan Green Crystal'],
      ['Lapisan', 'Crystal-Shield, self-healing'],
      ['Garansi', 'Hingga 10 tahun'],
    ],
  },
  'film-pengubah-warna': {
    summary: [['Finishing', 'Matte, satin, glossy']],
    detail: [
      ['Finishing', 'Matte, satin, ultra-gloss'],
      ['Bahan', 'PVC berkualitas tinggi'],
      ['Pemasangan', 'Pola digital cutting sesuai tipe kendaraan'],
    ],
  },
  'film-kaca-bangunan': {
    summary: [
      ['Blokir UV', 'Hingga 99%'],
      ['Manfaat', 'Hemat energi'],
    ],
    detail: [
      ['Blokir UV', 'Hingga 99%'],
      ['Panas', 'Ditolak secara signifikan'],
      ['Manfaat', 'Hemat energi, privasi lebih terjaga'],
      ['Perlindungan', 'Tambahan dari pecahan kaca'],
    ],
  },
};
