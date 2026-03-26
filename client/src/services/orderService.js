import api from "./api";

export const orderService = {
  async createOrder(payload) {
    const response = await api.post("/orders", payload);
    return response.data.data;
  },
  async getMyOrders() {
    const response = await api.get("/orders/mine");
    return response.data.data;
  },
  async getOrder(orderId) {
    const response = await api.get(`/orders/${orderId}`);
    return response.data.data;
  },
};

