import type { Metadata } from 'next';
import PriceList from './PriceList';

// Alat internal tim sales: sengaja TIDAK diindeks dan tanpa header/footer situs (lihat BARE_PREFIXES di SiteChrome.tsx).
export const metadata: Metadata = {
  title: 'Price List — Internal',
  robots: { index: false, follow: false },
};

export default function PricePage() {
  return <PriceList />;
}
