'use client';
import { useCart } from '@/components/CartProvider';

export default function ProductDetail({ product }) {
  const { addToCart } = useCart();
  return (
    <main style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start', paddingBottom: 40 }}>
      <img src={product.image} alt={product.name} style={{ width: '100%', height: 400, objectFit: 'cover', borderRadius: 8 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>{product.name}</h2>
        <div className="price" style={{ fontSize: 20 }}>${product.price.toFixed(2)}</div>
        <p className="muted">{product.description}</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn" onClick={() => addToCart(product, 1)}>Add to Cart</button>
        </div>
      </div>
    </main>
  );
}


