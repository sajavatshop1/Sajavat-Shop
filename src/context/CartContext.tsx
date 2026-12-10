import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Product, CartItem, Customer, CustomerAddress, CustomerCartItem, CustomerPaymentPreference } from '../types';
import { CATALOGUE_PRODUCTS } from '../data/catalogue';
import { trackAnalyticsEvent } from '../utils/analytics';

interface CouponState {
  code: string;
  discountPercentage: number;
  discountAmount: number;
  message: string;
}

interface ToastState {
  message: string;
  visible: boolean;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, finish?: string, giftWrap?: boolean) => void;
  removeFromCart: (productId: string, finish?: string) => void;
  updateQuantity: (productId: string, finish: string | undefined, quantity: number) => void;
  toggleGiftWrap: (productId: string, finish?: string) => void;
  syncCartProducts: (products: Product[]) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  discount: number;
  giftWrapTotal: number;
  shippingCost: number;
  total: number;
  coupon: CouponState | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recentlyViewed: string[];
  trackProductView: (productId: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isOrderLookupOpen: boolean;
  setIsOrderLookupOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  toast: ToastState;
  showToast: (message: string) => void;
  activeOrderId: string | null;
  setActiveOrderId: (orderId: string | null) => void;
  shippingSpeed: 'express' | 'priority';
  setShippingSpeed: (speed: 'express' | 'priority') => void;
  customer: Customer | null;
  customerToken: string | null;
  setCustomerAuth: (token: string, customer: Customer) => void;
  customerLogout: () => void;
  updateCustomerPreferences: (updates: {
    defaultAddress?: CustomerAddress;
    savedAddresses?: CustomerAddress[];
    savedPaymentPreference?: CustomerPaymentPreference;
    phone?: string;
    name?: string;
  }) => Promise<Customer | null>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function getLatestCatalogueProducts(): Product[] {
  try {
    const saved = localStorage.getItem('sajavat_local_products');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to static catalogue
  }
  return CATALOGUE_PRODUCTS;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const productsRef = useRef<Product[]>(getLatestCatalogueProducts());

  // Start a new visitor with an empty bag. Live catalogue records, rather than
  // stale snapshots, are the single source of truth for any items subsequently added.
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('sajavat_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const catalogueById = new Map(productsRef.current.map((product) => [product.id, product]));
          return parsed
            .map((item): CartItem | null => {
              const product = catalogueById.get(item?.product?.id);
              const quantity = Number(item?.quantity);
              if (!product || !Number.isSafeInteger(quantity) || quantity < 1) return null;
              return {
                product,
                quantity: Math.min(quantity, product.stock),
                ...(typeof item.finish === 'string' ? { finish: item.finish } : {}),
                giftWrap: Boolean(item.giftWrap)
              };
            })
            .filter((item): item is CartItem => item !== null);
        }
      }
    } catch {
      // Start with an empty bag if a cached value is malformed.
    }
    return [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sajavat_wishlist');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sajavat_recently_viewed');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === 'string');
      }
    } catch {
      // fallback
    }
    return [];
  });

  const [coupon, setCoupon] = useState<CouponState | null>(null);

  const [shippingSpeed, setShippingSpeed] = useState<'express' | 'priority'>('express');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isOrderLookupOpen, setIsOrderLookupOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const [customerToken, setCustomerToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('sajavat_patron_token');
    } catch {
      return null;
    }
  });

  const [customer, setCustomer] = useState<Customer | null>(() => {
    try {
      const saved = localStorage.getItem('sajavat_patron_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      return null;
    }
    return null;
  });

  const skipNextSyncRef = useRef(false);
  const hydratedTokenRef = useRef<string | null>(null);

  const hydrateFromCustomerProfile = useCallback((customerData: Customer) => {
    const catalogueById = new Map(productsRef.current.map((product) => [product.id, product]));
    skipNextSyncRef.current = true;

    if (Array.isArray(customerData.wishlist) && customerData.wishlist.length > 0) {
      setWishlist(prev => Array.from(new Set([...customerData.wishlist!, ...prev])).slice(0, 100));
    }

    if (Array.isArray(customerData.recentlyViewed) && customerData.recentlyViewed.length > 0) {
      setRecentlyViewed(prev => Array.from(new Set([...prev, ...customerData.recentlyViewed!])).slice(0, 12));
    }

    if (Array.isArray(customerData.cart) && customerData.cart.length > 0) {
      setCart(prev => {
        const merged = [...prev];
        for (const savedItem of customerData.cart as CustomerCartItem[]) {
          const product = catalogueById.get(savedItem.productId);
          if (!product) continue;
          const idx = merged.findIndex(
            item => item.product.id === savedItem.productId && item.finish === savedItem.finish
          );
          if (idx === -1) {
            merged.push({
              product,
              quantity: Math.max(1, Math.min(product.stock || 10, savedItem.quantity || 1)),
              ...(savedItem.finish ? { finish: savedItem.finish } : {}),
              giftWrap: Boolean(savedItem.giftWrap)
            });
          } else {
            merged[idx] = {
              ...merged[idx],
              quantity: Math.min(product.stock || 10, Math.max(merged[idx].quantity, savedItem.quantity || 1)),
              giftWrap: merged[idx].giftWrap || Boolean(savedItem.giftWrap)
            };
          }
        }
        return merged;
      });
    }
  }, []);

  const setCustomerAuth = (token: string, customerData: Customer) => {
    hydratedTokenRef.current = token;
    setCustomerToken(token);
    setCustomer(customerData);
    hydrateFromCustomerProfile(customerData);
    try {
      localStorage.setItem('sajavat_patron_token', token);
      localStorage.setItem('sajavat_patron_profile', JSON.stringify(customerData));
    } catch {}
  };

  const updateCustomerPreferences = useCallback(async (updates: {
    defaultAddress?: CustomerAddress;
    savedAddresses?: CustomerAddress[];
    savedPaymentPreference?: CustomerPaymentPreference;
    phone?: string;
    name?: string;
  }): Promise<Customer | null> => {
    if (!customerToken) return null;
    try {
      const res = await fetch('/api/customer/state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`
        },
        body: JSON.stringify(updates)
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.customer) {
        setCustomer(data.customer);
        try {
          localStorage.setItem('sajavat_patron_profile', JSON.stringify(data.customer));
        } catch {}
        return data.customer;
      }
    } catch {}
    return null;
  }, [customerToken]);

  const customerLogout = async () => {
    if (customerToken) {
      try {
        await fetch('/api/customer/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${customerToken}` }
        });
      } catch {}
    }
    hydratedTokenRef.current = null;
    setCustomerToken(null);
    setCustomer(null);
    try {
      localStorage.removeItem('sajavat_patron_token');
      localStorage.removeItem('sajavat_patron_profile');
    } catch {}
  };

  // Validate active customer session on boot and restore saved state
  useEffect(() => {
    if (!customerToken) return;
    fetch('/api/customer/me', {
      headers: { Authorization: `Bearer ${customerToken}` }
    })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Session invalid');
      })
      .then(data => {
        if (data && data.customer) {
          hydratedTokenRef.current = customerToken;
          setCustomer(data.customer);
          hydrateFromCustomerProfile(data.customer);
          localStorage.setItem('sajavat_patron_profile', JSON.stringify(data.customer));
        }
      })
      .catch(() => {
        hydratedTokenRef.current = null;
        setCustomerToken(null);
        setCustomer(null);
        try {
          localStorage.removeItem('sajavat_patron_token');
          localStorage.removeItem('sajavat_patron_profile');
        } catch {}
      });
  }, [customerToken, hydrateFromCustomerProfile]);

  const [toast, setToast] = useState<ToastState>({
    message: '',
    visible: false
  });

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 2800);
  };

  useEffect(() => {
    localStorage.setItem('sajavat_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('sajavat_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('sajavat_recently_viewed', JSON.stringify(recentlyViewed));
    } catch {}
  }, [recentlyViewed]);

  // Debounced sync of wishlist, cart, and recently viewed to Supabase-backed customer profile
  useEffect(() => {
    if (!customerToken || hydratedTokenRef.current !== customerToken) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const serializedCart: CustomerCartItem[] = cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        ...(item.finish ? { finish: item.finish } : {}),
        ...(item.giftWrap ? { giftWrap: true } : {})
      }));

      fetch('/api/customer/state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`
        },
        body: JSON.stringify({
          wishlist,
          cart: serializedCart,
          recentlyViewed
        })
      })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          if (data?.customer) {
            setCustomer(data.customer);
            try {
              localStorage.setItem('sajavat_patron_profile', JSON.stringify(data.customer));
            } catch {}
          }
        })
        .catch(() => {});
    }, 600);

    return () => clearTimeout(timer);
  }, [cart, wishlist, recentlyViewed, customerToken]);

  const addToCart = (product: Product, quantity = 1, finish?: string, giftWrap = false) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(
        item => item.product.id === product.id && item.finish === finish
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity, finish, giftWrap }];
    });
    trackAnalyticsEvent({
      eventName: 'add_to_cart',
      productId: product.id,
      productName: product.name,
      category: product.category,
      revenue: product.price * quantity
    });
    showToast(`"${product.name}" added to your celebration bag.`);
  };

  const removeFromCart = (productId: string, finish?: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.finish === finish)));
    showToast('Item removed from shopping bag.');
  };

  const updateQuantity = (productId: string, finish: string | undefined, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, finish);
      return;
    }
    setCart(prev =>
      prev.map(item => {
        if (item.product.id === productId && item.finish === finish) {
          return { ...item, quantity: Math.min(item.product.stock || 10, quantity) };
        }
        return item;
      })
    );
  };

  const toggleGiftWrap = (productId: string, finish?: string) => {
    setCart(prev =>
      prev.map(item => {
        if (item.product.id === productId && item.finish === finish) {
          return { ...item, giftWrap: !item.giftWrap };
        }
        return item;
      })
    );
  };

  const syncCartProducts = useCallback((liveProducts: Product[]) => {
    if (!Array.isArray(liveProducts) || liveProducts.length === 0) return;
    productsRef.current = liveProducts;
    const liveById = new Map(liveProducts.map((product) => [product.id, product]));
    setCart((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next = prev.map((item) => {
        const liveProduct = liveById.get(item.product.id);
        if (!liveProduct) return item;
        const nextQty = liveProduct.stock > 0 ? Math.min(item.quantity, liveProduct.stock) : item.quantity;
        if (item.product !== liveProduct || nextQty !== item.quantity) {
          changed = true;
          return {
            ...item,
            product: liveProduct,
            quantity: nextQty
          };
        }
        return item;
      });
      if (changed) {
        skipNextSyncRef.current = true;
        return next;
      }
      return prev;
    });
  }, []);

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        showToast('Removed from your festive wishlist.');
        return prev.filter(id => id !== productId);
      } else {
        showToast('Saved to your festive wishlist.');
        return [...prev, productId];
      }
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const trackProductView = useCallback((productId: string) => {
    if (!productId) return;
    setRecentlyViewed(prev => {
      if (prev[0] === productId) return prev;
      return [productId, ...prev.filter(id => id !== productId)].slice(0, 12);
    });
  }, []);

  // Subtotal & Calculations
  const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Gift wrap: free if subtotal >= 2999, else ₹150 per wrapped item
  const rawGiftWrapTotal = cart.reduce(
    (acc, item) => acc + (item.giftWrap ? 150 * item.quantity : 0),
    0
  );
  const giftWrapTotal = subtotal >= 2999 ? 0 : rawGiftWrapTotal;

  // Coupon Discount
  let discount = 0;
  if (coupon) {
    discount = Math.round((subtotal * coupon.discountPercentage) / 100);
  }

  const shippingCost = shippingSpeed === 'priority' ? 250 : (subtotal >= 2999 ? 0 : 150);
  const total = Math.max(0, subtotal - discount + giftWrapTotal + shippingCost);

  const applyCoupon = async (code: string) => {
    const clean = code.trim().toUpperCase();
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, subtotal })
      });
      const data = await res.json();
      if (data.valid) {
        setCoupon({
          code: data.code,
          discountPercentage: data.discountPercentage,
          discountAmount: data.discountAmount,
          message: data.message
        });
        showToast(data.message);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Invalid coupon code.' };
      }
    } catch {
      // Offline fallback
      if (clean === 'FESTIVE15') {
        setCoupon({
          code: 'FESTIVE15',
          discountPercentage: 15,
          discountAmount: Math.round(subtotal * 0.15),
          message: 'FESTIVE15 applied (15% festive gift savings)'
        });
        showToast('FESTIVE15 applied.');
        return { success: true, message: 'FESTIVE15 applied.' };
      }
      return { success: false, message: 'Unable to validate promotional code.' };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    showToast('Coupon removed.');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleGiftWrap,
        syncCartProducts,
        clearCart,
        itemCount,
        subtotal,
        discount,
        giftWrapTotal,
        shippingCost,
        total,
        coupon,
        applyCoupon,
        removeCoupon,
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewed,
        trackProductView,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isOrderLookupOpen,
        setIsOrderLookupOpen,
        isSearchOpen,
        setIsSearchOpen,
        toast,
        showToast,
        activeOrderId,
        setActiveOrderId,
        shippingSpeed,
        setShippingSpeed,
        customer,
        customerToken,
        setCustomerAuth,
        customerLogout,
        updateCustomerPreferences
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
