import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      // Calculate total value of items in cart
      get total() {
        return get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      },

      addItem: (product) => set((state) => {
        const existingItem = state.items.find(item => item._id === product._id);
        if (existingItem) {
          return {
            items: state.items.map(item => 
              item._id === product._id 
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          };
        }
        return { items: [...state.items, { ...product, quantity: 1 }] };
      }),

      removeItem: (productId) => set((state) => ({
        items: state.items.filter(item => item._id !== productId)
      })),

      updateQuantity: (productId, quantity) => set((state) => {
        if (quantity <= 0) {
          return { items: state.items.filter(item => item._id !== productId) };
        }
        return {
          items: state.items.map(item =>
            item._id === productId
              ? { ...item, quantity }
              : item
          )
        };
      }),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'comic-cart-storage', // unique name for localStorage
    }
  )
);
