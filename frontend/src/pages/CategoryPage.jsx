import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import ProductGridPage from './ProductGridPage';
import Spinner from '../components/common/Spinner';
import { Breadcrumbs, EmptyState } from '../components/common/Bits';

export default function CategoryPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api
      .get(`/categories/${slug}`)
      .then(({ data }) => setCategory(data.category))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner fullScreen />;

  if (notFound || !category) {
    return (
      <div className="py-unit-xl">
        <EmptyState icon="search_off" title="Collection not found" description="This collection may have been renamed or removed." />
      </div>
    );
  }

  return (
    <ProductGridPage
      key={category._id}
      categoryFilter={category._id}
      title={`The ${category.name} Collection`}
      subtitle={category.description}
      breadcrumbs={
        <Breadcrumbs
          items={[{ label: 'Home', to: '/' }, { label: 'Collections', to: '/collections' }, { label: category.name }]}
        />
      }
    />
  );
}
