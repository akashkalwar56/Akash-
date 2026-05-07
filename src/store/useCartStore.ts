import { create } from 'zustand';

export interface Product {
  id: string;
  name: string;
  nameNe: string;
  price: number;
  image: string;
  category: string;
  description: string;
  descriptionNe: string;
  discount?: number;
}

interface CartItem extends Product {
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  addItem: (product) => {
    const items = get().items;
    const existingItem = items.find((item) => item.id === product.id);
    if (existingItem) {
      set({
        items: items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      });
    } else {
      set({ items: [...items, { ...product, quantity: 1 }] });
    }
  },
  removeItem: (productId) =>
    set({ items: get().items.filter((item) => item.id !== productId) }),
  updateQuantity: (productId, quantity) =>
    set({
      items: get().items.map((item) =>
        item.id === productId ? { ...item, quantity: Math.max(0, quantity) } : item
      ),
    }),
  clearCart: () => set({ items: [] }),
  total: () =>
    get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
}));
