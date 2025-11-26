export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  phone: string;
  address?: string;
  role: 'customer' | 'restaurant' | 'driver';
  created_at: string;
}

export interface Restaurant {
  id: number;
  user_id: number;
  name: string;
  description: string;
  image: string;
  address: string;
  phone: string;
  category: string;
  rating: number;
  delivery_time: string;
  delivery_fee: number;
  min_order: number;
  is_open: boolean;
  created_at: string;
}

export interface MenuItem {
  id: number;
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  is_available: boolean;
  created_at: string;
}

export interface Order {
  id: number;
  user_id: number;
  restaurant_id: number;
  driver_id?: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  tax: number;
  total: number;
  delivery_address: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  price: number;
  name: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

