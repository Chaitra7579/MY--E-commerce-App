export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
}

// Minimal fetch helpers used by CartProvider and pages.
export async function apiGet(path, { searchParams } = {}) {
  const url = new URL(`${getApiBaseUrl()}${path}`);
  if (searchParams) {
    Object.entries(searchParams).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
  }
  const res = await fetch(url.toString(), { cache: 'no-store' });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

export async function apiPost(path, body) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {})
  });
  if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`);
  return res.json();
}

// Cart helpers
export async function fetchCart(cartId) {
  return apiGet('/api/cart', { searchParams: { cartId } });
}

export async function addToCartApi({ cartId, productId, quantity = 1 }) {
  return apiPost('/api/cart/add', { cartId, productId, quantity });
}

export async function removeFromCartApi({ cartId, productId }) {
  return apiPost('/api/cart/remove', { cartId, productId });
}


