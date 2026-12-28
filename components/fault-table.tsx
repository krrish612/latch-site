"use client";

import { useState } from "react";
import { SpecTable } from "@/components/spec-table";
import { Tabs } from "@/components/tabs";
import { FAULTS, REPO } from "@/lib/content";

// PR 5 came out of a live Groq run; everything in PR 11 is adapter work.
const FILTERS = [
  { name: "All", rows: FAULTS },
  { name: "Live Groq", rows: FAULTS.filter((f) => f.pr === 5) },
  { name: "Adapters", rows: FAULTS.filter((f) => f.pr === 11) },
];

export function FaultTable() {
  const [active, setActive] = useState(0);

  return (
    <div>
      <Tabs
        id="faults"
        label="Filter the faults"
        active={active}
        onSelect={setActive}
        items={FILTERS.map((f) => `${f.name} (${f.rows.length})`)}
        className="grid grid-cols-3"
        tabClassName="label min-h-11 px-1 text-left whitespace-nowrap text-muted hover:text-ink aria-selected:text-ink sm:px-3"
        barClassName="bg-signal"
        wrapperClassName="max-w-md"
      />
      <div id="faults-panel" role="tabpanel" aria-labelledby={`faults-tab-${active}`}>
        <SpecTable
          label="Faults and fixes"
          columns={[["PR", "w-[7%]"], ["Failure", "w-[27%]"], ["Cause & fix", "w-[36%]"], ["Proof", "w-[30%]"]]}
          rows={FILTERS[active].rows.map((f) => [
            <a key="pr" href={`${REPO}/pull/${f.pr}`} className="link inline-block font-mono text-[13px] tabular-nums max-lg:-my-3 max-lg:py-3">#{f.pr}</a>,
            <span key="failure" className="font-medium text-signal">{f.failure}</span>,
            f.fix,
            <span key="proof" className="text-muted">{f.proof}</span>,
          ])}
        />
      </div>
    </div>
  );
}
