"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

/** An accessible tab list with a sliding bar. `rail` turns it vertical from lg up. */
export function Tabs({ id, label, items, active, onSelect, rail, className, tabClassName, barClassName, wrapperClassName = "" }: {
  id: string;
  label: string;
  items: ReactNode[];
  active: number;
  onSelect: (index: number) => void;
  rail?: boolean;
  className: string;
  tabClassName: string;
  barClassName: string;
  wrapperClassName?: string;
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent) {
    const last = items.length - 1;
    const next = active === last ? 0 : active + 1;
    const previous = active === 0 ? last : active - 1;
    const target = { ArrowRight: next, ArrowDown: next, ArrowLeft: previous, ArrowUp: previous, Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    onSelect(target);
    tabs.current[target]?.focus();
  }

  return (
    <div className={`relative ${wrapperClassName}`} style={{ "--n": items.length, "--i": active } as CSSProperties}>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={className}>
        {items.map((item, i) => (
          <button
            key={i}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => onSelect(i)}
            className={tabClassName}
          >
            {item}
          </button>
        ))}
      </div>
      <span aria-hidden="true" className={`${rail ? "tab-bar-y max-lg:hidden" : "tab-bar"} ${barClassName}`} />
    </div>
  );
}
