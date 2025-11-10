'use client';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';

export default function CartPage() {
  const { items, subtotal, updateItem, removeItem, clearCart } = useCart();
  const entries = Object.values(items);

  return (
    <main style={{ paddingBottom: 40 }}>
      <h2 style={{ margin: '8px 0 16px' }}>Shopping Cart</h2>
      {entries.length === 0 ? (
        <div>
          <p>Your cart is empty.</p>
          <Link className="btn" href="/products">Browse Products</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {entries.map(({ product, quantity }) => (
              <div key={product.id} className="card" style={{ flexDirection: 'row', overflow: 'hidden' }}>
                <img src={product.image} alt={product.name} style={{ width: 140, height: 120, objectFit: 'cover' }} />
                <div className="card-body" style={{ flex: 1 }}>
                  <div className="row">
                    <strong>{product.name}</strong>
                    <span className="price">${(product.price * quantity).toFixed(2)}</span>
                  </div>
                  <div className="row">
                    <label className="muted">Qty</label>
                    <input
                      type="number"
                      min="0"
                      value={quantity}
                      onChange={(e) => updateItem(product.id, Number(e.target.value))}
                      style={{ width: 80, padding: 6, borderRadius: 6, border: '1px solid #e5e7eb' }}
                    />
                    <button className="btn secondary" onClick={() => removeItem(product.id)}>Remove</button>
                    <Link className="btn" href={`/products/${product.id}`}>View</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="card" style={{ alignSelf: 'start' }}>
            <div className="card-body">
              <h3 style={{ margin: 0 }}>Summary</h3>
              <div className="row">
                <span className="muted">Subtotal</span>
                <span className="price">${subtotal.toFixed(2)}</span>
              </div>
              <button className="btn" onClick={clearCart}>Checkout</button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}


