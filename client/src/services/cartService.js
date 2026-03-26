import api from "./api";

export const cartService = {
  async getCart() {
    const response = await api.get("/cart");
    return response.data.data;
  },
  async addItem(payload) {
    const response = await api.post("/cart/items", payload);
    return response.data.data;
  },
  async updateItem(cartItemId, quantity) {
    const response = await api.patch(`/cart/items/${cartItemId}`, { quantity });
    return response.data.data;
  },
  async removeItem(cartItemId) {
    const response = await api.delete(`/cart/items/${cartItemId}`);
    return response.data.data;
  },
  async clear() {
    const response = await api.delete("/cart/clear");
    return response.data.data;
  },
};
