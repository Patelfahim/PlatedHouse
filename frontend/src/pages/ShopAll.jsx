import { useSearchParams } from 'react-router-dom';
import ProductGridPage from './ProductGridPage';
import { Breadcrumbs } from '../components/common/Bits';

export default function ShopAll() {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('keyword');

  return (
    <ProductGridPage
      title={keyword ? `Results for "${keyword}"` : 'Shop All Jewellery'}
      subtitle="Every piece, one beautifully curated catalog."
      breadcrumbs={<Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop All' }]} />}
    />
  );
}
