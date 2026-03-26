import { useUiStore } from "../store/uiStore";

export const useTheme = () => {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);

  return {
    theme,
    toggleTheme,
  };
};

