import { create } from 'zustand';
import { AuthState, CartState, User, MenuItem, Restaurant, CartItem, RegisterData } from './types';
import { authAPI } from './api';

// Auth Store
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  login: async (email: string, password: string) => {
    try {
      const response = await authAPI.login(email, password);
      const { user, token } = response.data;
      set({ user, token });
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth-user', JSON.stringify(user));
        localStorage.setItem('auth-token', token);
        localStorage.setItem('token', token);
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  },
  register: async (data: RegisterData) => {
    try {
      const response = await authAPI.register(data);
      const { user, token } = response.data;
      set({ user, token });
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth-user', JSON.stringify(user));
        localStorage.setItem('auth-token', token);
        localStorage.setItem('token', token);
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
  },
  logout: () => {
    set({ user: null, token: null });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth-user');
      localStorage.removeItem('auth-token');
      localStorage.removeItem('token');
      localStorage.removeItem('cart-storage');
    }
  },
  isAuthenticated: () => {
    return !!get().token;
  },
}));

// Initialize auth from localStorage (call this in useEffect)
export const initializeAuth = () => {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem('auth-user');
    const token = localStorage.getItem('auth-token');
    if (user && token) {
      useAuthStore.setState({ 
        user: JSON.parse(user), 
        token 
      });
    }
  }
};

// Cart Store
export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  restaurant: null,
  addItem: (item: MenuItem, restaurant: Restaurant) => {
    const currentRestaurant = get().restaurant;
    
    // If adding from a different restaurant, clear cart
    if (currentRestaurant && currentRestaurant.id !== restaurant.id) {
      if (typeof window !== 'undefined' && !confirm('カートをクリアして新しいレストランから注文しますか？')) {
        return;
      }
      set({ items: [], restaurant: null });
    }

    const existingItem = get().items.find((i) => i.id === item.id);
    
    if (existingItem) {
      set({
        items: get().items.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      });
    } else {
      set({
        items: [...get().items, { ...item, quantity: 1 }],
        restaurant,
      });
    }
    
    saveCartToStorage(get());
  },
  removeItem: (itemId: number) => {
    const newItems = get().items.filter((i) => i.id !== itemId);
    set({
      items: newItems,
      restaurant: newItems.length === 0 ? null : get().restaurant,
    });
    saveCartToStorage(get());
  },
  updateQuantity: (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(itemId);
    } else {
      set({
        items: get().items.map((i) =>
          i.id === itemId ? { ...i, quantity } : i
        ),
      });
      saveCartToStorage(get());
    }
  },
  clearCart: () => {
    set({ items: [], restaurant: null });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cart-storage');
    }
  },
  getTotal: () => {
    return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
  },
  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },
}));

// Helper to save cart to localStorage
const saveCartToStorage = (state: CartState) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('cart-storage', JSON.stringify({
      items: state.items,
      restaurant: state.restaurant,
    }));
  }
};

// Initialize cart from localStorage (call this in useEffect)
export const initializeCart = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('cart-storage');
    if (stored) {
      try {
        const { items, restaurant } = JSON.parse(stored);
        useCartStore.setState({ items: items || [], restaurant: restaurant || null });
      } catch (e) {
        // Invalid JSON, ignore
      }
    }
  }
};
