"use client";

import { useSyncExternalStore } from "react";
import { onRootChange, SNOW_KEY } from "@/lib/theme";

const read = () => document.documentElement.dataset.snow !== "off";

function toggle() {
  const next = read() ? "off" : "on";
  document.documentElement.dataset.snow = next;
  try {
    localStorage.setItem(SNOW_KEY, next);
  } catch {
    // Storage is blocked: the choice lasts until the next load.
  }
}

/** The slash follows data-snow in CSS, so it is right before React loads. */
export function SnowToggle() {
  const on = useSyncExternalStore(onRootChange, read, () => true);

  return (
    <button type="button" onClick={toggle} aria-label={`Turn snowfall ${on ? "off" : "on"}`} className="label flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 border border-ink hover:bg-wash sm:px-3">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5M6.25 2.5 8 4.25 9.75 2.5M6.25 13.5 8 11.75l1.75 1.75" />
        <path d="m2 14 12-12" className="snow-slash stroke-paper" strokeWidth="3" />
        <path d="m2 14 12-12" className="snow-slash stroke-signal" />
      </svg>
      <span className="max-sm:hidden">Snow</span>
    </button>
  );
}
