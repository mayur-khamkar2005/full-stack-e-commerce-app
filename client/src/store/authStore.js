import { create } from "zustand";
import { authService } from "../services/authService";
import { clearStoredAuth, getStoredAuth, setStoredAuth } from "../utils/storage";
import { useCartStore } from "./cartStore";
import { useUiStore } from "./uiStore";

const persistedAuth = getStoredAuth();

const persistSession = (token, user) => {
  if (token && user) {
    setStoredAuth({ token, user });
  }
};

export const useAuthStore = create((set, get) => ({
  token: persistedAuth?.token || null,
  user: persistedAuth?.user || null,
  isLoading: false,
  async register(payload) {
    set({ isLoading: true });

    try {
      const auth = await authService.register(payload);
      persistSession(auth.token, auth.user);
      set({ token: auth.token, user: auth.user });
      useUiStore.getState().pushToast({
        title: "Welcome aboard",
        description: "Your account has been created.",
        tone: "success",
      });
      return auth;
    } finally {
      set({ isLoading: false });
    }
  },
  async login(payload) {
    set({ isLoading: true });

    try {
      const auth = await authService.login(payload);
      persistSession(auth.token, auth.user);
      set({ token: auth.token, user: auth.user });
      useUiStore.getState().pushToast({
        title: "Signed in",
        description: "Your storefront is ready.",
        tone: "success",
      });
      return auth;
    } finally {
      set({ isLoading: false });
    }
  },
  async fetchCurrentUser() {
    if (!get().token) {
      return null;
    }

    set({ isLoading: true });

    try {
      const user = await authService.getMe();
      const token = get().token;
      persistSession(token, user);
      set({ user });
      return user;
    } catch (error) {
      get().logout(true);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  async toggleWishlist(productId) {
    const data = await authService.toggleWishlist(productId);
    const nextUser = get().user
      ? {
          ...get().user,
          wishlist: data.wishlist,
        }
      : null;

    if (get().token && nextUser) {
      persistSession(get().token, nextUser);
    }

    set({ user: nextUser });

    useUiStore.getState().pushToast({
      title: data.isWishlisted ? "Saved to wishlist" : "Removed from wishlist",
      description: data.isWishlisted
        ? "You can revisit this product later."
        : "Your wishlist has been updated.",
      tone: data.isWishlisted ? "success" : "info",
    });

    return data;
  },
  logout(silent = false) {
    clearStoredAuth();
    useCartStore.getState().resetCart();
    set({ token: null, user: null, isLoading: false });

    if (!silent) {
      useUiStore.getState().pushToast({
        title: "Signed out",
        description: "Your session ended securely.",
        tone: "info",
      });
    }
  },
}));

