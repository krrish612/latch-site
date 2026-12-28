"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { LoadingStatus, useSwitching } from "@/components/skeleton";
import { Tabs } from "@/components/tabs";
import { python } from "@/lib/highlight";
import { TABS } from "@/lib/snippets";

const LABELS = ["Tool + policy", "Run loop", "Adapters"];

export function CodeTabs() {
  const [active, setActive] = useState(0);
  const { code, note } = TABS[active];
  const switching = useSwitching(String(active));

  return (
    <div>
      <div className="border border-ink">
        <Tabs
          id="code"
          label="Code examples"
          active={active}
          onSelect={setActive}
          items={LABELS.map((name, i) => (
            <span key={name} className="block sm:flex sm:items-center sm:gap-4">
              <span className="block font-mono text-xs text-muted sm:text-[13px]">0{i + 1}</span>
              <span className="block font-mono text-[13px] font-medium sm:text-sm">{name}</span>
            </span>
          ))}
          className="grid grid-cols-3 divide-x divide-rule"
          tabClassName="min-h-16 px-3 py-2 text-left hover:bg-wash aria-selected:bg-wash sm:px-5"
          barClassName="bg-signal"
        />
      </div>
      <div role="tabpanel" id="code-panel" aria-labelledby={`code-tab-${active}`} data-loading={switching} className="mt-8 grid gap-x-8 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <LoadingStatus on={switching}>Loading example</LoadingStatus>
          <div className="lg:sticky lg:top-20">
            <h3 className="font-serif text-[1.75rem] leading-[1.1] tracking-[-0.02em]"><span className="sk">{LABELS[active]}</span></h3>
            <p className="mt-3 max-w-[62ch] text-pretty"><span className="sk">{note}</span></p>
          </div>
        </div>
        <div className="plate min-w-0 border border-edge lg:col-span-8">
          <div className="flex items-center justify-between border-b border-edge bg-raised pl-4">
            <span className="font-mono text-xs text-code-dim">python</span>
            <CopyButton key={active} text={code} what="code" className="text-plate-ink hover:bg-edge" />
          </div>
          <div className="flex font-mono text-[13px] leading-[1.7]">
            <pre aria-hidden="true" className="shrink-0 pt-3.5 pb-10 pr-3 pl-4 text-right text-code-dim select-none">
              {code.split("\n").map((_, i) => i + 1).join("\n")}
            </pre>
            <pre tabIndex={0} aria-label={LABELS[active]} className="min-w-0 flex-1 overflow-x-auto pt-3.5 pb-10 pr-4 pl-2">
              <code className="sk">{python(code)}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
