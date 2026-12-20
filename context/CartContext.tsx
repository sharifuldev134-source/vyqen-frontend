"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/data/products";
import { useGetAllProductsQuery } from "@/redux/api/productApi";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedTemp?: string;
}

export type Currency = "BDT";
export type Ambiance = "candle" | "sunset" | "golden";

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedTemp?: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  discount: number;
  couponCode: string;
  applyCoupon: (code: string) => boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  openProductPage: (product: Product) => void;

  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;

  toast: string | null;
  showToast: (message: string) => void;

  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (amount: number) => string;

  ambiance: Ambiance;
  setAmbiance: (a: Ambiance) => void;
}

// Max units a customer can order: API stockQuantity if provided, otherwise unlimited.
export const getMaxQty = (product: Product): number => {
  if (product.inStock === false) return 0;
  if (product.isApi && typeof product.stockQuantity === "number") {
    return Math.max(product.stockQuantity, 0);
  }
  return Infinity;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [rawCart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("vyqen_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("vyqen_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currency, setCurrencyState] = useState<Currency>("BDT");

  const [ambiance, setAmbianceState] = useState<Ambiance>(() => {
    if (typeof window === "undefined") return "sunset";
    try {
      const saved = localStorage.getItem("vyqen_ambiance") as Ambiance;
      return saved || "sunset";
    } catch {
      return "sunset";
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const router = useRouter();
  const openProductPage = useCallback(
    (product: Product) => router.push(`/products/${product.id}`),
    [router]
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // Sync Currency to localStorage
  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem("vyqen_currency", c);
    } catch {
      // ignore
    }
  };

  // Sync Ambiance to localStorage & document classes
  const setAmbiance = (a: Ambiance) => {
    setAmbianceState(a);
    try {
      localStorage.setItem("vyqen_ambiance", a);
      if (typeof document !== "undefined") {
        document.documentElement.classList.remove("theme-candle", "theme-sunset", "theme-golden");
        document.documentElement.classList.add(`theme-${a}`);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("theme-candle", "theme-sunset", "theme-golden");
      document.documentElement.classList.add(`theme-${ambiance}`);
    }
  }, [ambiance]);

  // Format Price in Bangladeshi Taka (BDT ৳)
  const formatPrice = (amount: number): string => {
    return `৳${Math.round(amount).toLocaleString()}`;
  };

  // Keep cart items in sync with live stock from the API (the saved cart may hold stale product data)
  const { data: liveProducts } = useGetAllProductsQuery();
  const cart = useMemo(() => {
    if (!liveProducts) return rawCart;
    const byId = new Map(liveProducts.map((p) => [p.id, p]));
    return rawCart
      .map((item) => {
        const fresh = item.product.isApi ? byId.get(item.product.id) : undefined;
        if (!fresh) return item;
        return { ...item, product: fresh, quantity: Math.min(item.quantity, getMaxQty(fresh)) };
      })
      .filter((item) => item.quantity > 0);
  }, [rawCart, liveProducts]);

  // Save to local storage
  useEffect(() => {
    try {
      localStorage.setItem("vyqen_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("vyqen_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3200);
  };

  const addToCart = (product: Product, quantity = 1, selectedTemp?: string) => {
    const max = getMaxQty(product);
    const existing = cart.find((item) => item.product.id === product.id);
    const currentQty = existing?.quantity ?? 0;
    const allowed = Math.min(quantity, max - currentQty);

    if (allowed <= 0) {
      showToast(
        max <= 0
          ? `"${product.name}" is out of stock`
          : `Only ${max} of "${product.name}" available. Already in your bag.`
      );
      setIsCartOpen(true);
      return;
    }

    setCart((prev) => {
      if (prev.some((item) => item.product.id === product.id)) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: Math.min(item.quantity + allowed, max) }
            : item
        );
      }
      return [...prev, { product, quantity: allowed, selectedTemp: selectedTemp || product.colorTemperature }];
    });
    showToast(
      allowed < quantity
        ? `Only ${max} of "${product.name}" available. Added ${allowed} to your bag.`
        : `Added "${product.name}" to your bag`
    );
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const item = cart.find((i) => i.product.id === productId);
    const max = item ? getMaxQty(item.product) : Infinity;
    if (quantity > max) {
      showToast(`Only ${max} available in stock`);
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: Math.min(quantity, max) } : i
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    // A used promo code should not carry over to the next order
    setCouponCode("");
    setDiscountPercent(0);
  };

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    showToast(exists ? "Removed from your wishlist" : "Added to your wishlist");
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === "LUMEN15" || clean === "ORANGE15" || clean === "VYQEN15") {
      setCouponCode(clean);
      setDiscountPercent(0.15);
      showToast("Voucher applied: 15% VIP discount activated!");
      return true;
    }
    showToast("Invalid promo code. Try 'ORANGE15'");
    return false;
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discount = cartSubtotal * discountPercent;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        discount,
        couponCode,
        applyCoupon,
        isCartOpen,
        setIsCartOpen,
        wishlist,
        toggleWishlist,
        isInWishlist,
        openProductPage,
        isSearchOpen,
        setIsSearchOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        toast,
        showToast,
        currency,
        setCurrency,
        formatPrice,
        ambiance,
        setAmbiance,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
