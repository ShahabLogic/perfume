'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import { Cart } from '@/lib/types';

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addItem: (perfumeId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!Cookies.get('access_token')) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/orders/cart/');
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = async (perfumeId: number, quantity = 1) => {
    const { data } = await api.post('/orders/cart/add_item/', { perfume: perfumeId, quantity });
    setCart(data);
  };

  const updateItem = async (itemId: number, quantity: number) => {
    const { data } = await api.patch(`/orders/cart/items/${itemId}/`, { quantity });
    setCart(data);
  };

  const removeItem = async (itemId: number) => {
    const { data } = await api.delete(`/orders/cart/items/${itemId}/remove/`);
    setCart(data);
  };

  const clearCart = async () => {
    const { data } = await api.post('/orders/cart/clear/');
    setCart(data);
  };

  return (
    <CartContext.Provider value={{ cart, loading, refreshCart, addItem, updateItem, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
