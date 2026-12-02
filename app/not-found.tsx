import Link from 'next/link';
import type { Metadata } from 'next';

// Halaman 404 sendiri: memegang <main> (halaman bawaan Next.js tidak punya landmark utama sejak SiteChrome berhenti membungkus <main>)
// dan memberi jalan keluar ke halaman yang paling dicari pelanggan.
export const metadata: Metadata = {
  title: 'Halaman Tidak Ditemukan',
  robots: { index: false, follow: true },
};

const SHORTCUTS = [
  { href: '/quote', label: 'Minta Penawaran' },
  { href: '/dealers', label: 'Cari Dealer' },
  { href: '/warranty', label: 'Cek Garansi' },
  { href: '/contact', label: 'Hubungi Kami' },
];

export default function NotFound() {
  return (
    <main data-page="not-found">
      <section className="psec" style={{ paddingTop: '180px', paddingBottom: '120px', textAlign: 'center' }}>
        <div className="wrap" style={{ maxWidth: '640px' }}>
          <div
            aria-hidden="true"
            style={{ fontSize: 'clamp(72px, 16vw, 140px)', fontWeight: 800, lineHeight: 1, letterSpacing: '-.03em', color: 'var(--accent)' }}
          >
            404
          </div>
          <h1 style={{ margin: '16px 0 12px', fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: 800, color: 'var(--ink)', textWrap: 'balance' }}>
            Halaman Tidak Ditemukan
          </h1>
          <p style={{ margin: '0 0 32px', color: 'var(--muted)', fontSize: '16px', lineHeight: 1.7, textWrap: 'pretty' }}>
            Alamat yang dituju tidak ada atau sudah dipindahkan. Periksa lagi penulisan alamatnya, atau mulai dari beranda.
          </p>

          <Link href="/" className="pill pill--accent">
            Kembali ke Beranda
          </Link>

          <nav aria-label="Halaman yang sering dicari" style={{ marginTop: '40px' }}>
            <ul style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px 28px', margin: 0, padding: 0, listStyle: 'none' }}>
              {SHORTCUTS.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} style={{ color: 'var(--ink)', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '4px' }}>
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </main>
  );
}
