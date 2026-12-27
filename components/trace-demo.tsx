"use client";

import { useState } from "react";
import { Arrow } from "@/components/arrow";
import demo from "@/lib/trace-demo.json";

const { trace, toolMessages, replays } = demo;
const [first, last] = trace.turns;
const DRIFT_STEP = 2;

type Step = { title: string; meta: string; fault?: boolean; note: string; blocks: [string, unknown][] };

const STEPS: Step[] = [
  {
    title: "Request",
    meta: "API key redacted",
    note: "The prompt contained a fake API key. Latch blanks the client's key wherever it appears.",
    blocks: [["trace.messages", trace.messages]],
  },
  {
    title: "Tool calls",
    meta: "2 calls, 1 retry",
    note: "A 429 was retried after 2 seconds. The model then asked for two calls in one turn.",
    blocks: [
      ["trace.turns[0].retry_waits", first.retry_waits],
      ["trace.turns[0].response", first.response],
    ],
  },
  {
    title: "Paris",
    meta: "is_error: false",
    note: "The trace stores the outcome. The model gets only the message.",
    blocks: [
      ["Stored in the trace: turns[0].outcomes[0]", first.outcomes[0]],
      ["Sent to the model", toolMessages[0]],
    ],
  },
  {
    title: "Atlantis",
    meta: "is_error: true",
    fault: true,
    note: "The tool failed. The trace marks it with is_error. The model reads {\"error\": ...} in the message, and the loop carries on.",
    blocks: [
      ["Stored in the trace: turns[0].outcomes[1]", first.outcomes[1]],
      ["Sent to the model", toolMessages[1]],
    ],
  },
  {
    title: "Final reply",
    meta: "status: ok",
    note: "With no more tool calls, the loop ends and reports a status.",
    blocks: [
      ["trace.turns[1].response", last.response],
      ["trace.status", trace.status],
    ],
  },
];

// Latch reports the two whole outputs. Split them to mark the field that differs.
const [where, output] = replays.changed.drift[0].split(": output ");
const [recorded, replayed] = output
  .split(" -> ")
  .map((text) => JSON.parse(text.slice(1, -1)) as Record<string, string | number>);

const { concurrency, cache, max_calls, requires_approval } = trace.tools.get_weather.policies;
const POLICIES = Object.entries({ concurrency, cache, max_calls, requires_approval });

function Json({ value }: { value: unknown }) {
  return JSON.stringify(value, null, 2)
    .split(/(\[REDACTED\]|"is_error": true|\{\\"error\\")/)
    .map((part, i) => {
      if (i % 2 === 0) return part;
      if (part === "[REDACTED]") return <mark key={i} className="bg-ink px-1 text-paper">{part}</mark>;
      return <span key={i} className="font-medium text-signal">{part}</span>;
    });
}

const control = "label min-h-11 border border-ink px-4 hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

export function TraceDemo() {
  const [step, setStep] = useState(0);
  const [drift, setDrift] = useState(false);
  const { note, blocks } = STEPS[step];

  function toggleDrift() {
    setDrift(!drift);
    if (!drift) setStep(DRIFT_STEP);
  }

  return (
    <div className="border-y border-ink">
      <p className="border-b border-rule py-3 text-[15px] text-muted">
        Illustrative trace. Latch&apos;s <code className="font-mono text-[13px]">record_conversation()</code> and{" "}
        <code className="font-mono text-[13px]">replay()</code> generated it offline from a scripted model. Live trace
        recording has not been run yet.
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-rule py-3">
        <div className="flex flex-1 items-center gap-3 max-sm:justify-between">
          <button type="button" className={control} disabled={step === 0} onClick={() => setStep(step - 1)}>
            <Arrow to="left" />Prev
          </button>
          <span className="label" aria-live="polite">Step {step + 1} of {STEPS.length}</span>
          <button type="button" className={control} disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>
            Next<Arrow to="right" />
          </button>
        </div>
        <button
          type="button"
          aria-pressed={drift}
          onClick={toggleDrift}
          className="label min-h-11 border border-ink px-4 hover:bg-wash aria-pressed:border-signal aria-pressed:bg-signal aria-pressed:text-paper max-sm:w-full"
        >
          Simulate drift: {drift ? "on" : "off"}
        </button>
      </div>

      <div className="grid md:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="border-rule max-md:border-b md:border-r">
          <ol>
            {STEPS.map((s, i) => {
              const drifted = drift && i === DRIFT_STEP;
              const red = s.fault || drifted;
              return (
                <li key={s.title} className="border-b border-rule">
                  <button
                    type="button"
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => setStep(i)}
                    className={`grid min-h-14 w-full grid-cols-[1.5rem_1fr] border-l-2 border-transparent py-2 pl-3 text-left hover:bg-wash aria-[current=step]:bg-wash ${red ? "aria-[current=step]:border-signal" : "aria-[current=step]:border-ink"}`}
                  >
                    <span className="font-mono text-[13px] leading-6 text-muted tabular-nums">{i + 1}</span>
                    <span>
                      <span className="block text-[15px] leading-6 font-medium">{s.title}</span>
                      <span className={`block font-mono text-xs leading-5 ${red ? "text-signal" : "text-muted"}`}>
                        {s.meta}{drifted && ", drift"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="py-4 pr-4 pl-3.5">
            <p className="label mb-2 text-muted">get_weather policies</p>
            <dl className="font-mono text-xs leading-5">
              {POLICIES.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-2">
                  <dt className="text-muted">{name}</dt>
                  <dd>{JSON.stringify(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex-1 space-y-5 py-5 md:min-h-[26rem] md:pl-6">
            <p className="max-w-[60ch] text-[15px]">{note}</p>
            {blocks.map(([path, value]) => (
              <div key={path}>
                <p className="mb-1 font-mono text-xs text-muted">{path}</p>
                <pre className="font-mono text-[13px] leading-[1.6] break-words whitespace-pre-wrap">
                  <code><Json value={value} /></code>
                </pre>
              </div>
            ))}
          </div>

          <div className="border-t border-ink py-5 md:pl-6" aria-live="polite">
            <p className="flex flex-wrap items-baseline justify-between gap-x-6">
              <span className="label">Replay check</span>
              <span className={`font-mono text-[13px] font-medium ${drift ? "text-signal" : "text-pass"}`}>
                {drift ? "DRIFT · report.ok = False" : "MATCH · report.ok = True"}
              </span>
            </p>
            {drift ? (
              <>
                <p className="mt-3 text-[15px]">
                  get_weather now returns a different temperature. Latch reports both outputs; the changed field is marked here.
                </p>
                <dl className="mt-3 font-mono text-[13px] leading-6">
                  <div className="text-muted">{where}</div>
                  {Object.entries(recorded).map(([field, value]) => (
                    <div key={field} className="flex gap-3">
                      <dt className="w-28 shrink-0 text-muted">{field}</dt>
                      <dd>
                        {value === replayed[field] ? JSON.stringify(value) : (
                          <span className="text-signal">
                            <del><span className="sr-only">recorded </span>{value}</del>{" "}
                            <ins className="font-medium no-underline"><span className="sr-only">replayed </span>{replayed[field]}</ins>
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <p className="mt-3 text-[15px]">
                Replaying with the same tools gives the same outputs. Turn on drift to change what get_weather returns.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
