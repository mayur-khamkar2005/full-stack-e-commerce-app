import axios from "axios";
import { clearStoredAuth, getStoredAuth } from "../utils/storage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const auth = getStoredAuth();

  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = new Error(
      error.response?.data?.message || error.message || "Something went wrong."
    );

    normalizedError.status = error.response?.status;
    normalizedError.details = error.response?.data?.details;

    if (normalizedError.status === 401) {
      clearStoredAuth();
    }

    return Promise.reject(normalizedError);
  }
);

export default api;

