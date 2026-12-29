import { useCallback, useEffect, useState } from "react";

export const THEME_STORAGE_KEY = "expense-assistant-theme";

/** Light/dark toggle. The saved choice is applied before paint by the script in __root.tsx. */
export function useTheme() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Storage can be blocked (private mode); the toggle still works for this visit.
    }
    setIsDark(next);
  }, []);

  return { isDark, toggleTheme };
}
