import { create } from "zustand";
import { cartService } from "../services/cartService";
import { useUiStore } from "./uiStore";

const emptyCart = {
  items: [],
  subtotal: 0,
  shippingFee: 0,
  taxFee: 0,
  total: 0,
  itemCount: 0,
};

export const useCartStore = create((set) => ({
  cart: emptyCart,
  isLoading: false,
  async fetchCart() {
    set({ isLoading: true });

    try {
      const cart = await cartService.getCart();
      set({ cart });
      return cart;
    } finally {
      set({ isLoading: false });
    }
  },
  async addItem(payload) {
    set({ isLoading: true });

    try {
      const cart = await cartService.addItem(payload);
      set({ cart });
      useUiStore.getState().pushToast({
        title: "Added to cart",
        description: "The item is ready in your cart.",
        tone: "success",
      });
      return cart;
    } finally {
      set({ isLoading: false });
    }
  },
  async updateItem(cartItemId, quantity) {
    set({ isLoading: true });

    try {
      const cart = await cartService.updateItem(cartItemId, quantity);
      set({ cart });
      return cart;
    } finally {
      set({ isLoading: false });
    }
  },
  async removeItem(cartItemId) {
    set({ isLoading: true });

    try {
      const cart = await cartService.removeItem(cartItemId);
      set({ cart });
      useUiStore.getState().pushToast({
        title: "Item removed",
        description: "Your cart has been updated.",
        tone: "info",
      });
      return cart;
    } finally {
      set({ isLoading: false });
    }
  },
  async clearCart() {
    set({ isLoading: true });

    try {
      const cart = await cartService.clear();
      set({ cart });
      return cart;
    } finally {
      set({ isLoading: false });
    }
  },
  resetCart() {
    set({ cart: emptyCart, isLoading: false });
  },
}));
