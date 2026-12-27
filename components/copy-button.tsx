"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed");
    }
    setTimeout(() => setLabel("Copy"), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-10 shrink-0 cursor-pointer rounded border border-line px-3 text-sm text-muted hover:border-muted hover:text-ink"
    >
      <span aria-live="polite">{label}</span>
    </button>
  );
}
