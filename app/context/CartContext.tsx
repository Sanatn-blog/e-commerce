"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import type { PromoRules } from "@/lib/pricing";

interface CartItem {
  _id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category?: string;
  size?: string;
  color?: string;
}

interface CartContextType {
  cart: CartItem[];
  // False until the saved cart has been read, when `cart` is still empty
  cartLoaded: boolean;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (id: string, size?: string, color?: string) => void;
  updateQuantity: (
    id: string,
    quantity: number,
    size?: string,
    color?: string
  ) => void;
  updatePrices: (prices: Record<string, number>) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  appliedPromo: PromoRules | null;
  setAppliedPromo: (promo: PromoRules | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<PromoRules | null>(null);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
    const savedPromo = localStorage.getItem("appliedPromo");
    if (savedPromo) {
      const promo: PromoRules = JSON.parse(savedPromo);
      // Drops expired codes, and ones saved before the rules were stored
      if (new Date(promo.endDate) > new Date()) {
        setAppliedPromo(promo);
      }
    }
    setCartLoaded(true);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!cartLoaded) return;
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart, cartLoaded]);

  // Save promo to localStorage whenever it changes
  useEffect(() => {
    if (!cartLoaded) return;
    if (appliedPromo) {
      localStorage.setItem("appliedPromo", JSON.stringify(appliedPromo));
    } else {
      localStorage.removeItem("appliedPromo");
    }
  }, [appliedPromo, cartLoaded]);

  const addToCart = (
    item: Omit<CartItem, "quantity">,
    quantity: number = 1
  ) => {
    setCart((prev) => {
      // Find existing item with same id, size, and color
      const existingItem = prev.find(
        (i) =>
          i._id === item._id && i.size === item.size && i.color === item.color
      );
      if (existingItem) {
        return prev.map((i) =>
          i._id === item._id && i.size === item.size && i.color === item.color
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
  };

  const removeFromCart = (id: string, size?: string, color?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item._id === id && item.size === size && item.color === color)
      )
    );
  };

  const updateQuantity = (
    id: string,
    quantity: number,
    size?: string,
    color?: string
  ) => {
    if (quantity <= 0) {
      removeFromCart(id, size, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item._id === id && item.size === size && item.color === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  // Applies current prices from the server, keyed by product id
  const updatePrices = (prices: Record<string, number>) => {
    setCart((prev) =>
      prev.map((item) => ({ ...item, price: prices[item._id] ?? item.price }))
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoaded,
        addToCart,
        removeFromCart,
        updateQuantity,
        updatePrices,
        clearCart,
        cartCount,
        cartTotal,
        appliedPromo,
        setAppliedPromo,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
