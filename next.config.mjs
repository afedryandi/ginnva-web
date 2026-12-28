// @ts-check
import { withSentryConfig } from '@sentry/nextjs/config';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Uji di HP lewat jaringan lokal (http://192.168.88.31:3000): tanpa ini Next memblokir HMR dari alamat selain localhost. Hanya berlaku di `next dev`.
  allowedDevOrigins: ['192.168.88.31'],
  // Silence Turbopack workspace root warning (ada dua package-lock.json)
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    // Next 16 menolak mengoptimalkan gambar dari alamat jaringan lokal (mis. API lokal di 192.168.88.31). Dibuka hanya saat `next dev`;
    // di production API memakai domain publik (api.ginnva.id), jadi opsi ini tetap mati.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
    // Format modern — browser yang support AVIF/WebP otomatis dapat versi
    // yang lebih kecil tanpa perlu konversi manual.
    formats: ['image/avif', 'image/webp'],
    // Diperlukan supaya next/image bisa render gambar cover berita yang
    // di-upload lewat Filament (disimpan di api.ginnva.id/storage/...).
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.ginnva.id',
        pathname: '/storage/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        pathname: '/storage/**',
      },
      // API lokal (php artisan serve) mengirim alamat gambar berbasis APP_URL, mis. http://192.168.88.31:8000/storage/...
      ...(process.env.NODE_ENV !== 'production'
        ? [
            { protocol: /** @type {'http'} */ ('http'), hostname: '192.168.88.31', port: '8000', pathname: '/storage/**' },
            { protocol: /** @type {'http'} */ ('http'), hostname: '127.0.0.1', port: '8000', pathname: '/storage/**' },
          ]
        : []),
      {
        protocol: 'https',
        hostname: 'www.ginnvafilm.com',
        pathname: '/**',
      },
    ],
    // Ukuran device yang dioptimasi
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Compress output
  compress: true,

  // Security header dasar — sebelumnya tidak ada sama sekali (semua
  // request Next.js cuma pakai default bawaan framework, tanpa CSP/
  // clickjacking protection/dll). 'unsafe-inline' di script-src/style-src
  // dipakai karena Next.js App Router belum diset up dengan nonce-based
  // CSP (butuh middleware tambahan) — masih jauh lebih ketat daripada
  // tanpa CSP sama sekali, dan connect-src/img-src/frame-src dibatasi
  // cuma ke origin yang benar-benar dipakai (backend, GA, Google Maps
  // embed, Sentry).
  // Alamat produk lama (/product?id=…) yang masih diingat Google. Nomornya mengikuti config/site.ts.
  // /product tanpa id (atau id lain) tetap ditangani app/product/page.tsx.
  async redirects() {
    // Price list kaca film digabung dengan PPF di /price (2026-12-28).
    const gabungan = { source: '/pricelist-kacafilm', destination: '/price', permanent: true };

    const products = { 1: 'kaca-film-mobil', 2: 'film-pelindung-cat', 3: 'film-pengubah-warna', 4: 'film-kaca-bangunan' };

    return [gabungan, ...Object.entries(products).map(([id, slug]) => ({
      source: '/product',
      has: [{ type: /** @type {'query'} */ ('query'), key: 'id', value: id }],
      destination: `/product/${slug}`,
      permanent: true,
    }))];
  },

  async headers() {
    // 'unsafe-eval' CUMA di development — React pakai eval() untuk hot
    // reload/debugging di `next dev`, tapi "React will never use eval()
    // dalam production mode" (dari React sendiri), jadi CSP production
    // tetap ketat tanpa unsafe-eval.
    const isDev = process.env.NODE_ENV !== 'production';
    // Saat `next dev` dengan NEXT_PUBLIC_API_URL ke API lokal: koneksi, gambar, dan video dari API lokal diizinkan. Tidak berlaku di production.
    const devApi = isDev ? 'http://localhost:8000 http://127.0.0.1:8000 http://192.168.88.31:8000 ' : '';

    // Meta Pixel (dimuat lewat GTM) memanggil dua hal tambahan yang sebelumnya diblokir CSP (audit 2026-11-30, keputusan pemilik "kerjakan"):
    // (1) Parameter Builder, dua salinan CDN. Hanya BERKAS ITU yang diizinkan (sumber CSP dengan jalur persis), bukan seluruh unpkg.com atau
    //     cdn.jsdelivr.net, supaya paket lain di CDN umum tetap tidak bisa dijalankan di situs ini. Setelah pengalihan versi, CSP hanya
    //     memeriksa host, jadi jalur persis cukup untuk permintaan awal.
    // (2) Conversions API Gateway: pengiriman event ke *.conversionsapigateway.com dan satu titik akhir milik akun ini di AWS. Hanya connect-src
    //     (kirim data), bukan script-src. Bila Meta mengganti titik akhirnya, galat CSP muncul lagi di konsol dan daftar ini perlu diperbarui.
    const META_CAPI_SCRIPTS = [
      'https://unpkg.com/meta-capi-param-builder-clientjs/dist/clientParamBuilder.bundle.js',
      'https://cdn.jsdelivr.net/npm/meta-capi-param-builder-clientjs/dist/clientParamBuilder.bundle.js',
    ].join(' ');
    const META_CAPI_CONNECT = [
      'https://*.conversionsapigateway.com',
      'https://xd-f1cf3d4fdb19408ea770fc6f80817dcb.ecs.us-east-1.on.aws',
    ].join(' ');
    const csp = [
      "default-src 'self'",
      // Domain Google Tag/GA4 mengikuti daftar resmi Google (wildcard
      // subdomain, karena GA4 mengirim data ke endpoint regional seperti
      // region1.google-analytics.com, bukan cuma www.). script-src-elem
      // sengaja tidak diset -- otomatis mengikuti script-src.
      // connect.facebook.net (audit 2026-09-30) -- tag "Meta Ginnva - Page View"
      // di GTM me-load Meta Pixel (fbevents.js) dari domain ini; sebelumnya
      // tidak diizinkan, jadi tag itu selalu gagal ("Failed") di GTM Preview.
      `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' " : ''}https://*.googletagmanager.com https://*.google-analytics.com https://connect.facebook.net ${META_CAPI_SCRIPTS}`,
      "style-src 'self' 'unsafe-inline'",
      // https://*.facebook.com & https://*.facebook.net (audit 2026-09-30) --
      // Meta Pixel juga mengirim gambar tracking (fallback <img> pixel, mis.
      // www.facebook.com/tr?id=...) selain lewat fetch/beacon di connect-src.
      `img-src 'self' data: ${devApi}https://api.ginnva.id https://www.ginnvafilm.com https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://*.google.com https://*.facebook.com https://*.facebook.net`,
      // Sentry (Replay/compression) membuat Web Worker dari blob: --
      // tanpa worker-src, browser jatuh ke script-src yang tidak
      // mengizinkan blob:, jadi worker diblokir.
      "worker-src 'self' blob:",
      `media-src 'self' ${devApi}https://api.ginnva.id`,
      "font-src 'self' data:",
      // script.google.com + script.googleusercontent.com dipakai form GIIAS
      // (app/giias/GiiasForm.tsx) buat submit lead ke Google Sheet lewat
      // Apps Script Web App — googleusercontent.com adalah domain redirect
      // tempat Apps Script benar-benar mengembalikan response-nya.
      // api-dev.ginnva.id -- khusus dipakai app/price (backend
      // sementara masih di server dev, BUKAN NEXT_PUBLIC_API_URL yang
      // dipakai halaman lain di situs ini; login halaman itu sendiri pakai
      // username/password 1 akun bersama, BUKAN Google OAuth lagi).
      // https://*.facebook.com & https://*.facebook.net (audit 2026-09-30) --
      // Meta Pixel mengirim event tracking lewat fetch/beacon ke
      // www.facebook.com/tr, diblokir sebelum ini ditambahkan.
      `connect-src 'self' ${devApi}https://api.ginnva.id https://api-dev.ginnva.id https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://*.sentry.io https://*.ingest.sentry.io https://script.google.com https://script.googleusercontent.com https://*.facebook.com https://*.facebook.net ${META_CAPI_CONNECT}`,
      // www.googletagmanager.com: iframe <noscript> GTM & mode preview/debug GTM.
      "frame-src https://www.google.com https://www.googletagmanager.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join('; ');

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // Upload sourcemap hanya jalan kalau org/project/authToken di-set lewat
  // env (SENTRY_ORG, SENTRY_PROJECT, SENTRY_AUTH_TOKEN) — kalau kosong,
  // langkah ini di-skip otomatis tanpa bikin build gagal.
  silent: true,
  widenClientFileUpload: true,
});