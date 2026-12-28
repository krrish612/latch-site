"use client";

import { useState } from "react";

export function CopyButton({ text, what, className = "" }: { text: string; what: string; className?: string }) {
  const [label, setLabel] = useState("Copy");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Failed");
    }
    setTimeout(() => setLabel("Copy"), 1500);
  }

  return (
    <button type="button" onClick={copy} className={`label inline-flex min-h-11 min-w-24 shrink-0 items-center justify-end gap-2 px-4 ${className}`}>
      {label === "Copied" && (
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m1.5 6.5 3 3 6-7" pathLength="1" className="check" />
        </svg>
      )}
      <span aria-live="polite">{label}</span>
      <span className="sr-only"> {what}</span>
    </button>
  );
}
