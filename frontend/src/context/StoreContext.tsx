import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, getStoredToken, setStoredToken } from "../lib/api";
import type { CartItem, Category, Product, User } from "../types";

interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "error" | "info";
}

interface StoreContextValue {
  user: User | null;
  authLoading: boolean;
  categories: Category[];
  siteConfig: Record<string, string>;
  cart: CartItem[];
  wishlistIds: number[];
  quickPreviewProduct: Product | null;
  setQuickPreviewProduct: (product: Product | null) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => Promise<void>;
  notify: (text: string, tone?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "canvavault_cart";
const WISHLIST_STORAGE_KEY = "canvavault_wishlist";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteConfig, setSiteConfig] = useState<Record<string, string>>({});
  const [quickPreviewProduct, setQuickPreviewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const notify = useCallback((text: string, tone: "success" | "error" | "info" = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const loadWishlistFromServer = useCallback(async () => {
    try {
      const items = await apiFetch<Product[]>("/api/account/wishlist");
      setWishlistIds(items.map((p) => p.id));
    } catch {
      // keep local wishlist if unauthenticated
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getStoredToken()) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const me = await apiFetch<User>("/api/auth/me");
      setUser(me);
      await loadWishlistFromServer();
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [loadWishlistFromServer]);

  useEffect(() => {
    refreshUser();
    apiFetch<Category[]>("/api/categories").then(setCategories).catch(() => {});
    apiFetch<Record<string, string>>("/api/site-config").then(setSiteConfig).catch(() => {});
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await apiFetch<{ access_token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.access_token);
    setUser(res.user);
    await loadWishlistFromServer();
    return res.user;
  };

  const register = async (name: string, email: string, password: string): Promise<User> => {
    const res = await apiFetch<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    setStoredToken(res.access_token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    notify("Signed out of your CanvaVault account", "info");
  };

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, quantity }];
    });
    notify(`Added "${product.title}" to cart`);
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = async (productId: number) => {
    const exists = wishlistIds.includes(productId);
    setWishlistIds((prev) => (exists ? prev.filter((id) => id !== productId) : [...prev, productId]));
    if (user) {
      try {
        await apiFetch(`/api/account/wishlist/${productId}`, {
          method: exists ? "DELETE" : "POST",
        });
      } catch {
        // revert not required for demo resilience
      }
    }
    notify(exists ? "Removed from wishlist" : "Saved to wishlist", "info");
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        categories,
        siteConfig,
        cart,
        wishlistIds,
        quickPreviewProduct,
        setQuickPreviewProduct,
        login,
        register,
        logout,
        refreshUser,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        notify,
      }}
    >
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium shadow-lg border transition-all duration-200 ${
              t.tone === "error"
                ? "bg-red-600 text-white border-red-700"
                : t.tone === "info"
                ? "bg-[#1F2937] text-white border-gray-700"
                : "bg-[#6D28D9] text-white border-[#5B21B6]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
