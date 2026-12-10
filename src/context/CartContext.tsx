import { createContext, useState, useEffect, useContext, type ReactNode } from 'react';
import { cartApi } from '../api/cartApi';
import { AuthContext } from './AuthContext';
import type { Cart } from '../types/api';
import toast from 'react-hot-toast';
import { track } from '../utils/analytics';

interface CartContextValue {
  cartItems: Cart['items'];
  cart: Cart;
  loading: boolean;
  // True once the cart query has answered for the current account. A page that
  // needs to know whether the cart is empty waits for this instead of reading
  // the first render, which is empty for a moment even when items are coming.
  settled: boolean;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartTotal: () => number;
  itemCount: number;
}

const EMPTY_CART: Cart = { items: [], total: 0, count: 0 };

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const auth = useContext(AuthContext);
  const user = auth?.user ?? null;
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [settled, setSettled] = useState(false);

  const fetchCart = async () => {
    if (!user) {
      setCart(EMPTY_CART);
      setSettled(true);
      return;
    }
    try {
      setLoading(true);
      const data = await cartApi.getCart();
      setCart({
        items: data?.items ?? [],
        total: data?.total ?? 0,
        count: data?.count ?? 0,
      });
    } catch (error) {
      console.error('Failed to fetch cart', error);
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
      setSettled(true);
    }
  };

  useEffect(() => {
    setSettled(false);
    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addItem = async (productId: number, quantity = 1) => {
    if (!user) {
      toast.error('Please login to add items to cart.');
      return;
    }
    try {
      await cartApi.addItem(productId, quantity);
      track('add_to_cart', { productId });
      await fetchCart();
    } catch (error) {
      console.error('Failed to add item', error);
      throw error;
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      await cartApi.updateItem(itemId, quantity);
      await fetchCart();
    } catch (error) {
      console.error('Failed to update item', error);
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      await cartApi.removeItem(itemId);
      // Optimistic update, then re-fetch so totals come from the server.
      setCart((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== itemId),
        count: prev.count - 1,
      }));
      await fetchCart();
    } catch (error) {
      console.error('Failed to remove item', error);
    }
  };

  const clearCart = async () => {
    try {
      await cartApi.clearCart();
      setCart(EMPTY_CART);
    } catch (error) {
      console.error('Failed to clear cart', error);
    }
  };

  const getCartTotal = () => cart?.total ?? 0;
  const getCartCount = () => cart?.count ?? 0;
  void getCartCount;

  return (
    <CartContext.Provider value={{
      cartItems: cart.items,
      cart,
      loading,
      settled,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getCartTotal,
      itemCount: cart.count,
    }}>
      {children}
    </CartContext.Provider>
  );
};
