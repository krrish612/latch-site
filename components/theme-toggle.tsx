"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { CANVAS, THEME_KEY } from "@/lib/theme";

type Theme = keyof typeof CANVAS;

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", CANVAS[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage is blocked: the choice lasts until the next load.
  }
}

/** The icons and thumb follow data-theme in CSS, so they are right before React loads. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next = read() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(next);
    if (!document.startViewTransition) {
      root.classList.add("theme-fade");
      apply(next);
      setTimeout(() => root.classList.remove("theme-fade"), 200);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    root.style.setProperty("--wipe-x", `${x}px`);
    root.style.setProperty("--wipe-y", `${y}px`);
    root.style.setProperty("--wipe-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    // A second click skips the first wipe, which rejects `ready`. The theme is applied either way.
    document.startViewTransition(() => apply(next)).ready.catch(() => {});
  }

  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} className="theme-toggle relative grid h-10 w-18 shrink-0 grid-cols-2 place-items-center border border-ink hover:bg-wash">
      <span aria-hidden="true" className="theme-thumb absolute inset-y-0 left-0 w-1/2 bg-ink" />
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" className="theme-sun relative">
        <circle cx="8" cy="8" r="2.75" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => <path key={turn} d="M8 1v2.5" pathLength="1" transform={`rotate(${turn} 8 8)`} />)}
      </svg>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" className="theme-moon relative">
        <path d="M13.5 9.6A6 6 0 1 1 6.4 2.5a4.8 4.8 0 0 0 7.1 7.1Z" pathLength="1" />
      </svg>
    </button>
  );
}
