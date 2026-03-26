import { getStoredTheme } from "./storage";

export const getPreferredTheme = () => {
  if (typeof window === "undefined") {
    return "dark";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export const applyTheme = (theme) => {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.classList.toggle("dark", theme === "dark");
};

export const initializeTheme = () => {
  const theme = getStoredTheme() || getPreferredTheme();
  applyTheme(theme);
  return theme;
};

