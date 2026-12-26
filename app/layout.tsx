import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import SmoothScroll from '@/components/motion/SmoothScroll';
import './globals.css';
import SiteChrome from '@/components/layout/SiteChrome';
import SkipLink from '@/components/layout/SkipLink';
import { seoDefaults, SITE_NAME, SITE_DESCRIPTION, SITE_URL, canonical } from '@/config/seo';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import TrackingInit from '@/components/analytics/TrackingInit';
import { GoogleTagManager, GoogleTagManagerNoScript } from '@/components/analytics/GoogleTagManager';
import { Analytics } from '@vercel/analytics/next';
import JsonLd from '@/components/seo/JsonLd';

// Situs hanya punya tema terang: theme-color mengikuti latar halaman (var(--white)) supaya bilah alamat HP menyatu, dan color-scheme menjaga
// kolom isian dan bilah gulir asli browser tetap terang walau HP berada di mode gelap.
export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export const metadata: Metadata = {
  ...seoDefaults,
  ...canonical('/'),
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // Verifikasi domain untuk Meta Business (Facebook); tampil sebagai <meta name="facebook-domain-verification"> di semua halaman.
  verification: {
    other: { 'facebook-domain-verification': 'qwo79iqm7wxb4r8y0lr3bpwc22tcvj' },
  },
  keywords: [
    'PPF Indonesia', 'Paint Protection Film', 'kaca film mobil', 'Ginnva',
    'film pelindung cat', 'window film otomotif', 'pelindung cat kendaraan',
    'kaca film premium', 'dealer PPF Jakarta', 'garansi film kendaraan',
  ],
  openGraph: {
    ...seoDefaults.openGraph,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    ...seoDefaults.twitter,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body style={{ margin: 0, padding: 0, height: '100%' }} className="antialiased">
        {/* Gerak: kelas js-motion di <html> menyalakan keadaan awal animasi muncul-saat-digulir (lihat bagian "Gerak" di globals.css). Tidak dipasang
            bila pengguna meminta kurangi gerakan, jadi konten langsung tampil penuh. */}
        <Script id="motion-init" strategy="beforeInteractive">
          {`try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('js-motion')}}catch(e){}`}
        </Script>
        <SkipLink />
        <SmoothScroll />
        {/* Google Tag Manager (noscript) -- harus tepat setelah <body> dibuka */}
        <GoogleTagManagerNoScript />
        {/* Schema markup Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${SITE_URL}/#organization`,
              name: 'PT Ginnva Shield Indonesia',
              alternateName: ['Ginnva', 'Ginnva Shield Indonesia', 'Ginnva Indonesia'],
              url: SITE_URL,
              logo: `${SITE_URL}/image/ginnva-logo-red.webp`,
              sameAs: [
                'https://www.instagram.com/ginnva.id',
                'https://www.tiktok.com/@ginnva.id',
                'https://www.facebook.com/ginnvaid',
                'https://www.linkedin.com/company/ginnva-indonesia',
              ],
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'customer service',
                availableLanguage: 'Indonesian',
              },
            }),
          }}
        />
        {/* Schema markup WebSite: nama pendek "Ginnva" untuk hasil pencarian merek */}
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            url: SITE_URL,
            name: 'Ginnva',
            alternateName: ['Ginnva Shield Indonesia', 'ginnva.id'],
            inLanguage: 'id-ID',
            publisher: { '@id': `${SITE_URL}/#organization` },
          }}
        />
        <GoogleAnalytics />
        <GoogleTagManager />
        <TrackingInit />
        <Analytics />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}