import React, { createContext, useContext, useEffect, useState } from 'react';
import { getFriendsSync, getProductByIdSync } from '../data/api';
import type {
  CartItem,
  GarmentType,
  OccasionVoteState,
  Order,
  ReturnRequest,
  WardrobeItem,
} from '../types';

const KEYS = {
  cart: 'vastra_cart',
  wishlist: 'vastra_wishlist',
  wardrobe: 'vastra_wardrobe',
  orders: 'vastra_orders',
  returns: 'vastra_returns',
  occasion: 'vastra_occasion_room',
  eventDate: 'vastra_deadline_date',
};

const SEED_WARDROBE: WardrobeItem[] = [
  {
    id: 'w-seed-1',
    name: 'Ivory Pleated Linen Trousers',
    type: 'trousers',
    colorName: 'Ivory',
    colorHex: '#EDE8DC',
    fabric: 'Pure Linen',
    addedAt: '2026-10-12',
  },
  {
    id: 'w-seed-2',
    name: 'Espresso Leather Belt Loafers',
    type: 'shoe',
    colorName: 'Espresso',
    colorHex: '#422C22',
    fabric: 'Leather',
    addedAt: '2026-10-20',
  },
  {
    id: 'w-seed-3',
    name: 'Charcoal Handloom Kurta',
    type: 'kurta',
    colorName: 'Charcoal',
    colorHex: '#2C2B29',
    fabric: 'Cotton Silk',
    addedAt: '2026-11-04',
  },
];

function createDefaultOccasion(): OccasionVoteState {
  const friends = getFriendsSync();
  const choices: OccasionVoteState['choices'] = {};
  const votes: OccasionVoteState['votes'] = {};
  for (const f of friends) {
    choices[f.id] = {
      colorName: f.defaultColorName,
      colorHex: f.defaultColorHex,
      garmentType: f.garmentType,
    };
    votes[f.id] = f.id === 'ananya' ? ['Kabir', 'Meera'] : f.id === 'you' ? ['Ananya'] : ['Rohan'];
  }
  return {
    occasionTitle: 'Winter Sangeet & Reception — Udaipur',
    paletteTheme: 'Ivory, Sindoor Crimson & Brushed Brass',
    choices,
    votes,
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  wardrobe: WardrobeItem[];
  orders: Order[];
  returns: ReturnRequest[];
  occasionRoom: OccasionVoteState;
  eventDate: string;
  cartCount: number;
  cartSubtotalInr: number;
  toast: string | null;
  clearToast: () => void;
  setEventDate: (isoDate: string) => void;
  addToCart: (productId: string, size: string, quantity?: number) => void;
  updateCartQty: (productId: string, size: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  addWardrobeItem: (item: Omit<WardrobeItem, 'id' | 'addedAt'>) => void;
  removeWardrobeItem: (id: string) => void;
  placeOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status' | 'timeline'>) => Order;
  submitReturnRequest: (
    req: Omit<ReturnRequest, 'id' | 'status' | 'createdAt'>
  ) => ReturnRequest;
  updateOccasionChoice: (
    participantId: string,
    colorName: string,
    colorHex: string,
    garmentType?: GarmentType
  ) => void;
  toggleOccasionVote: (participantId: string, voterName?: string) => void;
  updateOccasionTitle: (title: string, paletteTheme: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readJson(KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJson(KEYS.wishlist, []));
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() =>
    readJson(KEYS.wardrobe, SEED_WARDROBE)
  );
  const [orders, setOrders] = useState<Order[]>(() => readJson(KEYS.orders, []));
  const [returns, setReturns] = useState<ReturnRequest[]>(() => readJson(KEYS.returns, []));
  const [occasionRoom, setOccasionRoom] = useState<OccasionVoteState>(() =>
    readJson(KEYS.occasion, createDefaultOccasion())
  );
  const [eventDate, setEventDateState] = useState<string>(() => {
    try {
      return localStorage.getItem(KEYS.eventDate) ?? '';
    } catch {
      return '';
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.wardrobe, JSON.stringify(wardrobe));
    } catch {
      // Ignore
    }
  }, [wardrobe]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.returns, JSON.stringify(returns));
    } catch {
      // Ignore
    }
  }, [returns]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.occasion, JSON.stringify(occasionRoom));
    } catch {
      // Ignore
    }
  }, [occasionRoom]);

  const setEventDate = (isoDate: string) => {
    setEventDateState(isoDate);
    try {
      localStorage.setItem(KEYS.eventDate, isoDate);
    } catch {
      // Ignore
    }
  };

  const addToCart = (productId: string, size: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(10, next[idx].quantity + quantity) };
        return next;
      }
      return [...prev, { productId, size, quantity }];
    });
    const product = getProductByIdSync(productId);
    showToast(product ? `Added ${product.name} (${size}) to bag` : 'Added item to bag');
  };

  const updateCartQty = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size
          ? { ...i, quantity: Math.min(10, quantity) }
          : i
      )
    );
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const product = getProductByIdSync(productId);
      if (exists) {
        showToast(product ? `Removed ${product.name} from wishlist` : 'Removed from wishlist');
        return prev.filter((id) => id !== productId);
      }
      showToast(product ? `Saved ${product.name} to wishlist` : 'Saved to wishlist');
      return [productId, ...prev];
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const addWardrobeItem = (item: Omit<WardrobeItem, 'id' | 'addedAt'>) => {
    const newItem: WardrobeItem = {
      ...item,
      id: `w-${Date.now()}`,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    setWardrobe((prev) => [newItem, ...prev]);
    showToast(`Added "${item.name}" to your wardrobe`);
  };

  const removeWardrobeItem = (id: string) => {
    setWardrobe((prev) => prev.filter((w) => w.id !== id));
    showToast('Removed piece from wardrobe');
  };

  const placeOrder = (
    orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'timeline'>
  ): Order => {
    const id = `VST-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const order: Order = {
      ...orderData,
      id,
      createdAt: now.toISOString(),
      status: 'Confirmed',
      timeline: [
        {
          step: 'Confirmed',
          timestamp: now.toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
          note: 'Order received and assigned to the atelier dispatch desk.',
        },
        {
          step: 'Packed',
          timestamp: 'Upcoming',
          note: 'Garment pressed and wrapped in acid-free muslin.',
        },
        {
          step: 'Shipped',
          timestamp: 'Upcoming',
          note: 'Handed to express courier partner.',
        },
        {
          step: 'Out for Delivery',
          timestamp: 'Upcoming',
          note: 'Courier out in your delivery pin code.',
        },
        {
          step: 'Delivered',
          timestamp: `Est. ${orderData.estimatedDelivery}`,
          note: 'Includes 2-day size exchange window.',
        },
      ],
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`Order ${id} confirmed`);
    return order;
  };

  const submitReturnRequest = (
    req: Omit<ReturnRequest, 'id' | 'status' | 'createdAt'>
  ): ReturnRequest => {
    const created: ReturnRequest = {
      ...req,
      id: `RET-${Math.floor(10000 + Math.random() * 90000)}`,
      status: 'Pickup Scheduled',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setReturns((prev) => [created, ...prev]);
    showToast(`${req.type === 'exchange' ? 'Exchange' : 'Return'} ${created.id} scheduled`);
    return created;
  };

  const updateOccasionChoice = (
    participantId: string,
    colorName: string,
    colorHex: string,
    garmentType?: GarmentType
  ) => {
    setOccasionRoom((prev) => ({
      ...prev,
      choices: {
        ...prev.choices,
        [participantId]: {
          colorName,
          colorHex,
          garmentType: garmentType ?? prev.choices[participantId]?.garmentType ?? 'kurta',
        },
      },
    }));
  };

  const toggleOccasionVote = (participantId: string, voterName = 'You') => {
    setOccasionRoom((prev) => {
      const existing = prev.votes[participantId] ?? [];
      const hasVoted = existing.includes(voterName);
      return {
        ...prev,
        votes: {
          ...prev.votes,
          [participantId]: hasVoted
            ? existing.filter((v) => v !== voterName)
            : [...existing, voterName],
        },
      };
    });
  };

  const updateOccasionTitle = (occasionTitle: string, paletteTheme: string) => {
    setOccasionRoom((prev) => ({ ...prev, occasionTitle, paletteTheme }));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotalInr = cart.reduce((acc, item) => {
    const p = getProductByIdSync(item.productId);
    return acc + (p ? p.priceInr * item.quantity : 0);
  }, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        wardrobe,
        orders,
        returns,
        occasionRoom,
        eventDate,
        cartCount,
        cartSubtotalInr,
        toast,
        clearToast: () => setToast(null),
        setEventDate,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        addWardrobeItem,
        removeWardrobeItem,
        placeOrder,
        submitReturnRequest,
        updateOccasionChoice,
        toggleOccasionVote,
        updateOccasionTitle,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
