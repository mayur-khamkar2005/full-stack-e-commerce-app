import api from "./api";

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get("/products", { params });
    return response.data.data;
  },
  async getTrendingProducts(params = {}) {
    const response = await api.get("/products/trending/list", { params });
    return response.data.data;
  },
  async getProduct(identifier) {
    const response = await api.get(`/products/${identifier}`);
    return response.data.data;
  },
  async getRelatedProducts(identifier, params = {}) {
    const response = await api.get(`/products/${identifier}/related`, { params });
    return response.data.data;
  },
  async submitReview(productId, payload) {
    const response = await api.post(`/products/${productId}/reviews`, payload);
    return response.data.data;
  },
  async createProduct(payload) {
    const response = await api.post("/products", payload);
    return response.data.data;
  },
  async updateProduct(productId, payload) {
    const response = await api.put(`/products/${productId}`, payload);
    return response.data.data;
  },
  async deleteProduct(productId) {
    const response = await api.delete(`/products/${productId}`);
    return response.data;
  },
};
