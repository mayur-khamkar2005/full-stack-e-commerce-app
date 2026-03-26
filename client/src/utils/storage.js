const AUTH_STORAGE_KEY = "nova_cart_auth";
const THEME_STORAGE_KEY = "nova_cart_theme";

export const getStoredAuth = () => {
  try {
    const value = localStorage.getItem(AUTH_STORAGE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

export const setStoredAuth = (value) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(value));
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getStoredTheme = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredTheme = (theme) => {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
};

