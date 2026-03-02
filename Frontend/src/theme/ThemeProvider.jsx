import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext({
  theme: "system",         // 'light' | 'dark' | 'system'
  isDark: false,
  setTheme: (_t) => {},
});

const THEME_KEY = "theme";  // localStorage key

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved || "system";
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState(
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  // Watch system changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const shouldDark = theme === "dark" || (theme === "system" && systemPrefersDark);
    root.classList.toggle("dark", shouldDark);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme, systemPrefersDark]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark" || (theme === "system" && systemPrefersDark),
      setTheme,
    }),
    [theme, systemPrefersDark]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
