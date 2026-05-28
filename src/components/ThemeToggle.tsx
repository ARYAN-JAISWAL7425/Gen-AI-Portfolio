"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

export default function ThemeToggle() {
  // Start undefined to avoid SSR/CSR mismatch — the inline pre-hydration
  // script in layout.tsx has already set the right class on <html>.
  const [theme, setTheme] = useState<Theme | undefined>(undefined);

  useEffect(() => {
    const current = (document.documentElement.getAttribute("data-theme") as Theme | null) || "dark";
    setTheme(current);
  }, []);

  function applyTheme(next: Theme) {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  }

  function spawnStarburst(cx: number, cy: number, toLight: boolean) {
    const layer = document.createElement("div");
    layer.className = "starburst";
    layer.style.left = `${cx}px`;
    layer.style.top = `${cy}px`;
    layer.dataset.direction = toLight ? "to-light" : "to-dark";
    document.body.appendChild(layer);

    const COUNT = 14;
    for (let i = 0; i < COUNT; i++) {
      const p = document.createElement("span");
      p.className = "starburst-particle";
      const angle = (Math.PI * 2 * i) / COUNT + (Math.random() - 0.5) * 0.45;
      const distance = 70 + Math.random() * 70;
      const size = 5 + Math.random() * 7;
      p.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
      p.style.setProperty("--s", `${size}px`);
      p.style.setProperty("--d", `${Math.random() * 90}ms`);
      p.style.setProperty("--rot", `${(Math.random() - 0.5) * 360}deg`);
      layer.appendChild(p);
    }

    // Center flash
    const flash = document.createElement("span");
    flash.className = "starburst-flash";
    layer.appendChild(flash);

    window.setTimeout(() => layer.remove(), 1300);
  }

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next: Theme = theme === "light" ? "dark" : "light";
    const doc = document as DocumentWithVT;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    // Click origin for the circular reveal + starburst
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const root = document.documentElement;
    root.style.setProperty("--vt-x", `${cx}px`);
    root.style.setProperty("--vt-y", `${cy}px`);
    const maxR = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy),
    );
    root.style.setProperty("--vt-r", `${maxR}px`);
    root.setAttribute("data-vt-direction", next === "light" ? "to-light" : "to-dark");

    if (!reduced) spawnStarburst(cx, cy, next === "light");

    if (!doc.startViewTransition || reduced) {
      applyTheme(next);
      return;
    }

    doc.startViewTransition(() => {
      applyTheme(next);
    });
  }

  // While we don't know the theme yet (first render), render a placeholder
  // so layout doesn't shift.
  const isLight = theme === "light";
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-cursor="hide"
      data-active-theme={theme ?? "dark"}
    >
      {/* Show sun in dark mode (click → light), moon in light mode (click → dark) */}
      {!isLight && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )}
      {isLight && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
