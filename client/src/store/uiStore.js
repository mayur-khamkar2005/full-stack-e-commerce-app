import { create } from "zustand";
import { getStoredTheme, setStoredTheme } from "../utils/storage";
import { applyTheme, getPreferredTheme } from "../utils/theme";

const initialTheme = getStoredTheme() || getPreferredTheme();

applyTheme(initialTheme);

export const useUiStore = create((set, get) => ({
  theme: initialTheme,
  mobileMenuOpen: false,
  toasts: [],
  setTheme: (theme) => {
    applyTheme(theme);
    setStoredTheme(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const nextTheme = get().theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    setStoredTheme(nextTheme);
    set({ theme: nextTheme });
  },
  openMobileMenu: () => set({ mobileMenuOpen: true }),
  closeMobileMenu: () => set({ mobileMenuOpen: false }),
  pushToast: ({ title, description = "", tone = "info" }) => {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}`;

    set((state) => ({
      toasts: [...state.toasts, { id, title, description, tone }],
    }));

    window.setTimeout(() => {
      get().removeToast(id);
    }, 3600);
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));

