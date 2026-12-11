import type { ReactNode } from "react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cartStore";
import { useCartHydration } from "@/hooks/useCartHydration";
import { getProduct } from "./products";

// Thin layer over the local cart store, keyed by our product slugs.
export function CartProvider({ children }: { children: ReactNode }) {
  useCartHydration();
  return <>{children}</>;
}

export function useCart() {
  const store = useCartStore();
  const lines = store.items.flatMap((item) => {
    const product = getProduct(item.slug);
    return product ? [{ slug: product.slug, qty: item.quantity }] : [];
  });
  const count = store.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = store.items.reduce((sum, item) => {
    const product = getProduct(item.slug);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);

  const add = (slug: string, qty = 1) => {
    if (!getProduct(slug)) {
      toast.error("This item isn't available right now.");
      return;
    }
    store.addItem(slug, qty);
  };
  const setQty = (slug: string, qty: number) => store.updateQuantity(slug, qty);
  const remove = (slug: string) => store.removeItem(slug);

  return {
    lines,
    count,
    subtotal,
    add,
    setQty,
    remove,
    clear: store.clearCart,
    open: store.drawerOpen,
    setOpen: store.setDrawerOpen,
  };
}
