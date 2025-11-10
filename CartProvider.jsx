'use client';
// CartProvider exposes a React context that:
// - Persists cartId to localStorage
// - Hydrates cart from backend on load
// - Proxies add/remove/update actions to backend and normalizes state
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { addToCartApi, fetchCart, removeFromCartApi } from '@/lib/apiClient';

const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_CART': {
      const { cartId, items } = action.payload;
      const itemsMap = {};
      for (const it of items) {
        itemsMap[it.product.id] = { product: it.product, quantity: it.quantity };
      }
      return { ...state, cartId, items: itemsMap, hydrated: true };
    }
    case 'SET_CART_ID': {
      return { ...state, cartId: action.payload };
    }
    case 'ADD': {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items[product.id];
      const nextQty = (existing?.quantity || 0) + quantity;
      return {
        ...state,
        items: {
          ...state.items,
          [product.id]: { product, quantity: nextQty }
        }
      };
    }
    case 'UPDATE': {
      const { productId, quantity } = action.payload;
      const items = { ...state.items };
      if (quantity <= 0) delete items[productId];
      else items[productId] = { ...items[productId], quantity };
      return { ...state, items };
    }
    case 'REMOVE': {
      const { productId } = action.payload;
      const items = { ...state.items };
      delete items[productId];
      return { ...state, items };
    }
    case 'CLEAR':
      return { ...state, items: {} };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: {}, cartId: null, hydrated: false });

  useEffect(() => {
    const savedId = typeof window !== 'undefined' ? window.localStorage.getItem('cartId') : null;
    if (savedId) {
      dispatch({ type: 'SET_CART_ID', payload: savedId });
      fetchCart(savedId)
        .then((data) => {
          if (data?.cartId) {
            window.localStorage.setItem('cartId', data.cartId);
          }
          dispatch({ type: 'SET_CART', payload: { cartId: data.cartId || savedId, items: data.items || [] } });
        })
        .catch(() => {
          // ignore fetch errors; keep empty cart
          dispatch({ type: 'SET_CART', payload: { cartId: savedId, items: [] } });
        });
    } else {
      dispatch({ type: 'SET_CART', payload: { cartId: null, items: [] } });
    }
  }, []);

  const value = useMemo(() => {
    const entries = Object.values(state.items);
    const count = entries.reduce((sum, it) => sum + it.quantity, 0);
    const subtotal = entries.reduce((sum, it) => sum + it.product.price * it.quantity, 0);
    return {
      items: state.items,
      cartId: state.cartId,
      hydrated: state.hydrated,
      count,
      subtotal,
      // Add to cart via API, then replace local state from server
      addToCart: async (product, quantity = 1) => {
        const data = await addToCartApi({ cartId: state.cartId, productId: product.id, quantity });
        if (data?.cartId && data.cartId !== state.cartId) {
          dispatch({ type: 'SET_CART_ID', payload: data.cartId });
          if (typeof window !== 'undefined') window.localStorage.setItem('cartId', data.cartId);
        }
        dispatch({ type: 'SET_CART', payload: { cartId: data.cartId, items: data.items } });
      },
      // Update is implemented as remove-then-add to achieve a target quantity
      updateItem: async (productId, quantity) => {
        const current = state.items[productId]?.quantity || 0;
        if (quantity <= 0) {
          const data = await removeFromCartApi({ cartId: state.cartId, productId });
          dispatch({ type: 'SET_CART', payload: { cartId: data.cartId, items: data.items } });
          return;
        }
        // If product exists, remove it and re-add with desired quantity to match server
        if (current !== quantity) {
          if (current > 0) {
            await removeFromCartApi({ cartId: state.cartId, productId });
          }
          const data = await addToCartApi({ cartId: state.cartId, productId, quantity });
          if (data?.cartId && data.cartId !== state.cartId) {
            dispatch({ type: 'SET_CART_ID', payload: data.cartId });
            if (typeof window !== 'undefined') window.localStorage.setItem('cartId', data.cartId);
          }
          dispatch({ type: 'SET_CART', payload: { cartId: data.cartId, items: data.items } });
        }
      },
      removeItem: async (productId) => {
        const data = await removeFromCartApi({ cartId: state.cartId, productId });
        dispatch({ type: 'SET_CART', payload: { cartId: data.cartId, items: data.items } });
      },
      clearCart: () => {
        // Client-side clear; optionally we could add a backend clear route
        dispatch({ type: 'CLEAR' });
      }
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}


