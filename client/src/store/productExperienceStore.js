import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useProductExperienceStore = create(
  persist(
    (set) => ({
      recentlyViewedIds: [],
      trendingProducts: [],
      setTrendingProducts: (products) => set({ trendingProducts: products }),
      addRecentlyViewed: (productId) =>
        set((state) => ({
          recentlyViewedIds: [
            productId,
            ...state.recentlyViewedIds.filter((id) => id !== productId),
          ].slice(0, 8),
        })),
      clearRecentlyViewed: () => set({ recentlyViewedIds: [] }),
    }),
    {
      name: "product-experience-store",
      partialize: (state) => ({
        recentlyViewedIds: state.recentlyViewedIds,
      }),
    }
  )
);
