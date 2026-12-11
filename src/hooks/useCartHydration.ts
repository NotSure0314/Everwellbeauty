import { useEffect } from "react";
import { useCartStore } from "@/stores/cartStore";

export function useCartHydration() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);
}
