import { useCallback, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ThemeContext, THEME_STORAGE_KEY, type Theme } from "./ThemeContext";

// index.html sets the class before React loads, so read it back here (no flash).
const readInitial = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => unknown;
};

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitial);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const root = document.documentElement;
      const doc = document as ViewTransitionDoc;

      const commit = () => {
        flushSync(() => setTheme(next));
        applyTheme(next);
      };

      if (prefersReducedMotion()) {
        commit();
        return;
      }

      if (doc.startViewTransition) {
        const x = origin?.x ?? window.innerWidth;
        const y = origin?.y ?? 0;
        const r = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );
        root.style.setProperty("--nx-x", `${x}px`);
        root.style.setProperty("--nx-y", `${y}px`);
        root.style.setProperty("--nx-r", `${r}px`);
        doc.startViewTransition(commit);
        return;
      }

      root.classList.add("theme-anim");
      commit();
      window.setTimeout(() => root.classList.remove("theme-anim"), 360);
    },
    [theme],
  );

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
