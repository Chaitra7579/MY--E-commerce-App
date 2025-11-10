import { getApiBaseUrl } from '@/lib/apiClient';
import ProductDetail from './product-detail';

async function fetchProduct(id) {
  const res = await fetch(`${getApiBaseUrl()}/api/products/${id}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export default async function ProductDetailPage({ params }) {
  const product = await fetchProduct(params.id);
  if (!product) {
    return <main><p>Product not found.</p></main>;
  }
  return <ProductDetail product={product} />;
}


