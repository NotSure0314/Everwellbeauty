import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  slug: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (slug: string, quantity?: number) => void;
  updateQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
}

const MAX_QUANTITY = 99;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,
      setDrawerOpen: (open) => set({ drawerOpen: open }),

      addItem: (slug, quantity = 1) => {
        const amount = Math.max(1, Math.floor(quantity));
        const current = get().items.find((item) => item.slug === slug);
        const nextQuantity = Math.min(MAX_QUANTITY, (current?.quantity ?? 0) + amount);

        set({
          items: current
            ? get().items.map((item) =>
                item.slug === slug ? { ...item, quantity: nextQuantity } : item,
              )
            : [...get().items, { slug, quantity: nextQuantity }],
        });
      },

      updateQuantity: (slug, quantity) => {
        if (quantity <= 0) {
          get().removeItem(slug);
          return;
        }

        const nextQuantity = Math.min(MAX_QUANTITY, Math.floor(quantity));
        set({
          items: get().items.map((item) =>
            item.slug === slug ? { ...item, quantity: nextQuantity } : item,
          ),
        });
      },

      removeItem: (slug) => {
        set({ items: get().items.filter((item) => item.slug !== slug) });
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "everwell-cart",
      storage: createJSONStorage(() => localStorage),
      // Loaded after mount so the first render matches server-rendered HTML.
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
