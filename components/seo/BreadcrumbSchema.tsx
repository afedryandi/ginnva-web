import { SITE_URL } from '@/config/seo';
import JsonLd from '@/components/seo/JsonLd';

export interface Crumb {
  name: string;
  /** Path relatif, mis. "/product/kaca-film-mobil". Beranda ("Beranda", "/") ditambahkan otomatis di urutan pertama. */
  path: string;
}

/** Data terstruktur BreadcrumbList: Google menampilkan jejak "ginnva.id > Produk > Kaca Film Mobil" di hasil pencarian. */
export default function BreadcrumbSchema({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: 'Beranda', path: '/' }, ...items];

  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: all.map((crumb, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: crumb.name,
          item: `${SITE_URL}${crumb.path === '/' ? '' : crumb.path}`,
        })),
      }}
    />
  );
}
