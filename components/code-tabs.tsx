"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { TABS } from "@/lib/snippets";

const LABELS = ["01 Tool + policy", "02 Run loop", "03 Adapters"];

// Just enough Python for the three fixed snippets: strings, comments, keywords and types, numbers, punctuation.
const TOKENS =
  /("""[\s\S]*?"""|f?"(?:[^"\\\n]|\\.)*")|(#.*)|\b(from|import|def|return|str|int|bool|dict|True)\b|\b(\d+(?:\.\d+)?)\b|([()[\]{}:,.=@>-]+)/g;
const COLORS = ["text-code-string", "text-code-dim", "text-code-keyword", "text-code-number", "text-code-dim"];

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let end = 0;
  for (const match of code.matchAll(TOKENS)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    out.push(code.slice(end, match.index));
    out.push(<span key={match.index} className={COLORS[kind]}>{match[0]}</span>);
    end = match.index + match[0].length;
  }
  out.push(code.slice(end));
  return out;
}

export function CodeTabs() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { code, note } = TABS[active];

  function onKeyDown(event: KeyboardEvent) {
    const last = TABS.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div>
      <div className="plate bg-ink text-wash">
        <div className="flex flex-col border-b border-muted sm:flex-row sm:justify-between">
          <div role="tablist" aria-label="Code examples" onKeyDown={onKeyDown} className="grid grid-cols-3 max-sm:border-b max-sm:border-muted sm:flex">
            {LABELS.map((label, i) => (
              <button
                key={label}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`tab-${i}`}
                aria-selected={i === active}
                aria-controls="code-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className="label min-h-11 px-3 text-left text-code-dim hover:text-wash aria-selected:bg-wash aria-selected:text-ink sm:px-5"
              >
                {label}
              </button>
            ))}
          </div>
          <CopyButton key={active} text={code} what="code" className="text-left text-wash hover:bg-muted max-sm:px-3 sm:text-center" />
        </div>
        <div role="tabpanel" id="code-panel" aria-labelledby={`tab-${active}`} className="flex font-mono text-[13px] leading-[1.65]">
          <pre aria-hidden="true" className="shrink-0 py-5 pr-3 pl-3 text-right text-code-dim select-none sm:pl-5">
            {code.split("\n").map((_, i) => i + 1).join("\n")}
          </pre>
          <pre tabIndex={0} className="min-w-0 flex-1 overflow-x-auto py-5 pr-5 pl-2">
            <code>{highlight(code)}</code>
          </pre>
        </div>
      </div>
      <p className="mt-3 text-[15px] text-muted">{note}</p>
    </div>
  );
}
