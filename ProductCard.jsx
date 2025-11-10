'use client';
import Link from 'next/link';
import { useCart } from './CartProvider';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  return (
    <div className="card">
      <img src={product.image} alt={product.name} />
      <div className="card-body">
        <div className="row">
          <strong>{product.name}</strong>
          <span className="price">${product.price.toFixed(2)}</span>
        </div>
        <div className="row">
          <Link className="btn secondary" href={`/products/${product.id}`}>View</Link>
          <button className="btn" onClick={() => addToCart(product, 1)}>Add to Cart</button>
        </div>
      </div>
    </div>
  );
}


