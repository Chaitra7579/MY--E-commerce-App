'use client';
import Link from 'next/link';
import { useCart } from './CartProvider';

export default function Header() {
  const { count } = useCart();
  return (
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0' }}>
      <h1 style={{ margin: 0 }}>
        <Link href="/" style={{ textDecoration: 'none' }}>Shop</Link>
      </h1>
      <nav style={{ display: 'flex', gap: 16 }}>
        <Link href="/products">Products</Link>
        <Link href="/cart">Cart ({count})</Link>
      </nav>
    </header>
  );
}


