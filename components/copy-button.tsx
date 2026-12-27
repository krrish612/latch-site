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
    <button type="button" onClick={copy} className={`label min-h-11 min-w-20 shrink-0 px-4 ${className}`}>
      <span aria-live="polite">{label}</span>
      <span className="sr-only"> {what}</span>
    </button>
  );
}
