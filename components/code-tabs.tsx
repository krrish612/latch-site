"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { TABS } from "@/lib/snippets";

export function CodeTabs() {
  const [active, setActive] = useState(0);
  const tab = TABS[active];

  return (
    <div className="rounded-lg border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-2">
        <div role="group" aria-label="Code examples" className="flex flex-wrap gap-1">
          {TABS.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="min-h-10 cursor-pointer rounded px-3 text-sm text-muted hover:text-ink aria-pressed:bg-line aria-pressed:text-ink"
            >
              {label}
            </button>
          ))}
        </div>
        <CopyButton key={active} text={tab.code} />
      </div>
      <pre tabIndex={0} aria-label={`${tab.label} example`} className="overflow-x-auto p-4 font-mono text-[13px] leading-6 sm:p-5">
        <code>{tab.code}</code>
      </pre>
      <p className="border-t border-line px-4 py-3 text-sm text-muted sm:px-5">{tab.note}</p>
    </div>
  );
}
