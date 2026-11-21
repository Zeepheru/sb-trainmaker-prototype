import { useLayoutEffect, useState } from "react";

const STORAGE_KEY = "train-designer-theme";
type Theme = "light" | "dark";

function initialTheme(): Theme {
  try {
    const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // The toggle remains usable when browser storage is unavailable.
  }
  return globalThis.document?.documentElement?.classList.contains("dark") ||
    globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Only the standalone shell owns the page theme. Embedded editors inherit it. */
export function useTheme(standalone: boolean) {
  const [theme, setTheme] = useState<Theme>(() => (standalone ? initialTheme() : "light"));
  useLayoutEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!standalone || !root) return;
    const previousDark = root.classList.contains("dark");
    const previousTheme = root.getAttribute("data-trainmaker-theme");
    root.classList.toggle("dark", theme === "dark");
    root.setAttribute("data-trainmaker-theme", theme);
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, theme);
    } catch {
      /* Session preference only. */
    }
    return () => {
      root.classList.toggle("dark", previousDark);
      if (previousTheme === null) root.removeAttribute("data-trainmaker-theme");
      else root.setAttribute("data-trainmaker-theme", previousTheme);
    };
  }, [standalone, theme]);
  return {
    darkMode: theme === "dark",
    toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")),
  };
}
