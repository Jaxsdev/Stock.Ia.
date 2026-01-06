
export interface Product {
  id: string;
  name: string;
  category: string;
  entryPrice: number;
  exitPrice: number;
  stock: number;
  minStock: number;
  image: string;
}

export interface Sale {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  profit: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  richContent?: any;
}

export interface Note {
  id: string;
  content: string;
  timestamp: string;
}

export enum ViewState {
  WELCOME = 'WELCOME',
  DASHBOARD = 'DASHBOARD',
  INVENTORY = 'INVENTORY',
  HISTORY = 'HISTORY',
  LOW_STOCK = 'LOW_STOCK',
  CART = 'CART',
  CHAT = 'CHAT',
  ADD_PRODUCT = 'ADD_PRODUCT',
  SETTINGS = 'SETTINGS',
  LOGIN = 'LOGIN',
  NOTES = 'NOTES'
}

export type MovementType = 'SALE' | 'RESTOCK' | 'RETURN' | 'ADJUSTMENT';
export type PaymentMethod = 'EFECTIVO' | 'YAPE' | 'TRANSFERENCIA';

export interface Movement {
  id: string;
  date: string;
  type: MovementType;
  items: { productId: string; name: string; quantity: number; price: number }[];
  total: number;
  paymentMethod?: PaymentMethod;
  user?: string;
  notes?: string;
}

export interface UserSettings {
  name: string;
  password?: string;
  themeColor: string;
  cloudSyncUrl?: string;
  autoSyncEnabled?: boolean;
}
