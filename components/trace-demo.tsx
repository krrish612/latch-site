"use client";

import { useState } from "react";
import demo from "@/lib/trace-demo.json";

const { trace, toolMessages, replays } = demo;
const [first, last] = trace.turns;

const STEPS = [
  {
    title: "Request",
    note: "The prompt contained a fake API key. Latch blanks the client's key wherever it appears in the trace.",
    blocks: [["trace.messages", trace.messages]],
  },
  {
    title: "Tool calls",
    note: "A 429 was retried after 2 seconds. The model then asked for two tools in one turn. Arguments are kept as the raw string.",
    blocks: [
      ["trace.turns[0].retry_waits", first.retry_waits],
      ["trace.turns[0].response", first.response],
    ],
  },
  {
    title: "Result: Paris",
    note: "The trace stores the outcome. The model gets the same content as a role: \"tool\" message.",
    blocks: [
      ["trace.turns[0].outcomes[0]", first.outcomes[0]],
      ["Message sent to the model", toolMessages[0]],
    ],
  },
  {
    title: "Error: Atlantis",
    note: "The tool failed, so the outcome has is_error: true. The model reads the error as JSON, and the conversation carries on.",
    blocks: [
      ["trace.turns[0].outcomes[1]", first.outcomes[1]],
      ["Message sent to the model", toolMessages[1]],
    ],
  },
  {
    title: "Answer",
    note: "With no more tool calls, the loop ends and reports a status.",
    blocks: [
      ["trace.turns[1].response", last.response],
      ["trace.status", trace.status],
    ],
  },
] as { title: string; note: string; blocks: [string, unknown][] }[];

function Json({ value }: { value: unknown }) {
  const parts = JSON.stringify(value, null, 2).split(/(\[REDACTED\]|"is_error": true)/);
  return (
    <pre tabIndex={0} aria-label="JSON" className="overflow-x-auto font-mono text-[13px] leading-6">
      <code>
        {parts.map((part, i) =>
          part === "[REDACTED]" ? (
            <mark key={i} className="rounded-sm bg-accent px-1 text-ground">{part}</mark>
          ) : part === '"is_error": true' ? (
            <span key={i} className="text-bad">{part}</span>
          ) : (
            part
          ),
        )}
      </code>
    </pre>
  );
}

const button =
  "min-h-10 cursor-pointer rounded border border-line px-4 text-sm hover:border-muted disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:border-accent aria-pressed:text-accent";

export function TraceDemo() {
  const [step, setStep] = useState(0);
  const [changed, setChanged] = useState(false);
  const { title, note, blocks } = STEPS[step];
  const report = changed ? replays.changed : replays.unchanged;

  return (
    <div className="space-y-6">
      <div className="grid rounded-lg border border-line bg-panel lg:grid-cols-[13rem_minmax(0,1fr)]">
        <ol className="flex flex-wrap gap-1 border-b border-line p-2 lg:flex-col lg:border-r lg:border-b-0">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
                className="min-h-10 w-full cursor-pointer rounded px-3 text-left text-sm text-muted hover:text-ink aria-[current=step]:bg-line aria-[current=step]:text-ink"
              >
                {i + 1}. {s.title}
              </button>
            </li>
          ))}
        </ol>
        <div className="flex min-w-0 flex-col lg:min-h-[34rem]">
          <div className="flex-1 space-y-5 p-4 sm:p-5" aria-live="polite">
            <h3 className="sr-only">{title}</h3>
            <p className="max-w-[65ch] text-muted">{note}</p>
            {blocks.map(([path, value]) => (
              <div key={path}>
                <p className="mb-1 font-mono text-[13px] text-accent">{path}</p>
                <Json value={value} />
              </div>
            ))}
          </div>
          <div className="flex gap-2 border-t border-line p-3">
            <button type="button" className={button} disabled={step === 0} onClick={() => setStep(step - 1)}>
              Back
            </button>
            <button type="button" className={button} disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>
              Next step
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-4 sm:p-5">
          <p className="max-w-[52ch] text-muted">
            Now replay the trace. If get_weather returns 21° for Paris instead of 18°, the report shows the drift.
          </p>
          <div role="group" aria-label="Tool version" className="flex gap-2">
            <button type="button" className={button} aria-pressed={!changed} onClick={() => setChanged(false)}>
              Same tool
            </button>
            <button type="button" className={button} aria-pressed={changed} onClick={() => setChanged(true)}>
              Changed output
            </button>
          </div>
        </div>
        <dl className="grid gap-x-6 gap-y-3 p-4 font-mono text-[13px] leading-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:p-5" aria-live="polite">
          <dt className="text-muted">report.ok</dt>
          <dd className={report.ok ? "" : "text-bad"}>{report.ok ? "True" : "False"}</dd>
          <dt className="text-muted">report.drift</dt>
          <dd className="break-words">{report.drift.length ? report.drift.join("\n") : "[]"}</dd>
          <dt className="text-muted">report.skipped</dt>
          <dd>[]</dd>
        </dl>
      </div>
    </div>
  );
}
