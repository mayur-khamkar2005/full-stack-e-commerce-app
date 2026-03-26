import api from "./api";

export const adminService = {
  async getDashboard() {
    const response = await api.get("/admin/dashboard");
    return response.data.data;
  },
  async getProducts(params = {}) {
    const response = await api.get("/admin/products", { params });
    return response.data.data;
  },
  async getOrders(params = {}) {
    const response = await api.get("/admin/orders", { params });
    return response.data.data;
  },
  async updateOrderStatus(orderId, payload) {
    const response = await api.patch(`/admin/orders/${orderId}`, payload);
    return response.data.data;
  },
  async getUsers() {
    const response = await api.get("/admin/users");
    return response.data.data;
  },
};

