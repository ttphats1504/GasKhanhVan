import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  stock?: number;
}

interface CartState {
  items: CartItem[];
  totalQuantity: number;
  totalAmount: number;
}

// Load cart from localStorage
const loadCartFromStorage = (): CartState => {
  if (typeof window === 'undefined') {
    return { items: [], totalQuantity: 0, totalAmount: 0 };
  }
  try {
    const savedCart = localStorage.getItem('gkv_cart');
    if (savedCart) {
      const items: CartItem[] = JSON.parse(savedCart).items.map((item: CartItem) => ({
        ...item, product_id: String(item.product_id), price: Number(item.price),
      }));
      return { items, ...calculateTotals(items) };
    }
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
  }
  return { items: [], totalQuantity: 0, totalAmount: 0 };
};

// Save cart to localStorage
const saveCartToStorage = (state: CartState) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('gkv_cart', JSON.stringify(state));
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
};

// Calculate totals
const calculateTotals = (items: CartItem[]) => {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { totalQuantity, totalAmount };
};

const initialState: CartState = { items: [], totalQuantity: 0, totalAmount: 0 };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.items.find(
        (item) => item.product_id === action.payload.product_id
      );
      if ((existingItem?.quantity ?? 0) + action.payload.quantity > (action.payload.stock ?? Infinity)) return;
      if (existingItem) {
        const quantity = existingItem.quantity + action.payload.quantity;
        Object.assign(existingItem, action.payload, { quantity });
      } else {
        state.items.push({ ...action.payload });
      }
      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      saveCartToStorage(state);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.product_id !== action.payload
      );
      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      saveCartToStorage(state);
    },

    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find(
        (item) => item.product_id === action.payload
      );
      if (item && item.quantity < (item.stock ?? Infinity)) {
        item.quantity += 1;
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalAmount = totals.totalAmount;
        saveCartToStorage(state);
      }
    },

    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find(
        (item) => item.product_id === action.payload
      );
      if (item && item.quantity > 1) {
        item.quantity -= 1;
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalAmount = totals.totalAmount;
        saveCartToStorage(state);
      }
    },

    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      saveCartToStorage(state);
    },

    // Hydrate cart from localStorage (for SSR)
    hydrateCart: (state) => {
      const savedState = loadCartFromStorage();
      state.items = savedState.items;
      state.totalQuantity = savedState.totalQuantity;
      state.totalAmount = savedState.totalAmount;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  hydrateCart,
} = cartSlice.actions;

export default cartSlice.reducer;

