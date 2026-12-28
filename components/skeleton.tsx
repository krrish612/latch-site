"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export const useReducedMotion = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);

/**
 * True for 200ms after `key` changes; a new change restarts the wait. Put it on a panel as data-loading:
 * the new content is already laid out, and globals.css draws each `.sk` line as a bar, so nothing shifts.
 */
export function useSwitching(key: string) {
  const [settled, setSettled] = useState(key);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (settled === key) return;
    const timer = setTimeout(() => setSettled(key), 200);
    return () => clearTimeout(timer);
  }, [key, settled]);

  return settled !== key && !reduced;
}

/** One bar or block. Size it with `className`. */
export function Skeleton({ plate, className = "" }: { plate?: boolean; className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${plate ? "skeleton-plate" : ""} ${className}`} />;
}

export function LoadingStatus({ on, children }: { on: boolean; children: string }) {
  return <span role="status" aria-live="polite" className="sr-only">{on ? children : ""}</span>;
}
