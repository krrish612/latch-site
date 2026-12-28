"use client";

import { useState } from "react";
import { Arrow } from "@/components/arrow";
import { LoadingStatus, useSwitching } from "@/components/skeleton";
import { Tabs } from "@/components/tabs";
import { json } from "@/lib/highlight";
import demo from "@/lib/trace-demo.json";

const { trace, toolMessages, replays } = demo;
const [first, last] = trace.turns;
const DRIFT_STEP = 2;

type Step = { title: string; meta: string; status: string; retry?: string; outcome?: { is_error: boolean; duration_s: number }; fault?: boolean; note: string; blocks: [string, unknown][] };

const STEPS: Step[] = [
  {
    title: "Request",
    meta: "API key redacted",
    status: "sent",
    note: "The prompt contained a fake API key. Latch blanks the client's key wherever it appears.",
    blocks: [["trace.messages", trace.messages]],
  },
  {
    title: "Tool calls",
    meta: "2 calls, 1 retry",
    status: first.response.finish_reason,
    retry: `${first.retry_waits.length} (${first.retry_waits[0]}s)`,
    note: "A 429 was retried after 2 seconds. The model then asked for two calls in one turn.",
    blocks: [
      ["trace.turns[0].retry_waits", first.retry_waits],
      ["trace.turns[0].response", first.response],
    ],
  },
  {
    title: "Paris",
    meta: "is_error: false",
    status: "ok",
    outcome: first.outcomes[0],
    note: "The trace stores the outcome. The model gets only the message.",
    blocks: [
      ["Stored in the trace: turns[0].outcomes[0]", first.outcomes[0]],
      ["Sent to the model", toolMessages[0]],
    ],
  },
  {
    title: "Atlantis",
    meta: "is_error: true",
    status: "error",
    outcome: first.outcomes[1],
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
    status: last.response.finish_reason,
    retry: String(last.retry_waits.length),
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

// Only concurrency does anything here: the model asked for both calls at once, so they ran in parallel.
const POLICY_STEPS = [1, 2, 3];

const control = "label inline-flex min-h-11 items-center border border-ink px-4 hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

export function TraceDemo() {
  const [step, setStep] = useState(0);
  const [drift, setDrift] = useState(false);
  const { title, note, blocks, status, retry, outcome, fault } = STEPS[step];
  const switching = useSwitching(String(step));
  const strip = [
    ["step status", status],
    ["retry", retry ?? "–"],
    ["is_error", outcome ? String(outcome.is_error) : "–"],
    ["duration_s", outcome ? String(outcome.duration_s) : "–"],
  ];
  const applies = POLICY_STEPS.includes(step);
  const policies = (
    <>
      <p className="label mb-2 text-muted">get_weather policies</p>
      <dl className="font-mono text-xs leading-5">
        {POLICIES.map(([name, value]) => {
          const active = applies && name === "concurrency";
          return (
            <div key={name} className={`-mx-2 flex gap-3 px-2 py-0.5 ${active ? "bg-wash font-medium" : ""}`}>
              <dt className={`flex-1 ${active ? "" : "text-muted"}`}>{name}{active && <span className="text-pass"> · in effect</span>}</dt>
              <dd>{JSON.stringify(value)}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );

  function toggleDrift() {
    setDrift(!drift);
    if (!drift) setStep(DRIFT_STEP);
  }

  return (
    <div className="grid gap-x-8 gap-y-6 border-t border-ink pt-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-20">
          <Tabs
            id="trace-step"
            label="Trace steps"
            rail
            active={step}
            onSelect={setStep}
            items={STEPS.map((s, i) => {
              const drifted = drift && i === DRIFT_STEP;
              return (
                <span key={s.title} className="flex items-baseline gap-4 max-lg:justify-center">
                  <span className="font-mono text-[13px] tabular-nums">0{i + 1}</span>
                  <span className="max-lg:sr-only">
                    <span className="block text-[15px]">{s.title}</span>
                    <span className={`block font-mono text-xs leading-5 font-normal ${s.fault || drifted ? "text-signal" : "text-muted"}`}>
                      {s.meta}{drifted && ", drift"}
                    </span>
                  </span>
                </span>
              );
            })}
            className="grid grid-cols-5 gap-px border border-rule bg-rule lg:auto-rows-fr lg:grid-cols-1 lg:gap-0 lg:border-0 lg:border-l lg:bg-transparent"
            tabClassName="min-h-12 bg-paper px-4 text-left text-muted hover:bg-wash hover:text-ink aria-selected:text-ink aria-selected:font-medium max-lg:aria-selected:bg-ink max-lg:aria-selected:text-paper lg:min-h-16"
            barClassName="bg-signal"
          />
          <div className="mt-8 border-t border-rule pt-4 max-lg:hidden">{policies}</div>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-8">
        <div id="trace-step-panel" role="tabpanel" aria-labelledby={`trace-step-tab-${step}`}>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <h3 className="font-serif text-[1.75rem] leading-[1.1] tracking-[-0.02em]"><span className="sk">{title}</span></h3>
            <button
              type="button"
              aria-pressed={drift}
              onClick={toggleDrift}
              className={`${control} aria-pressed:border-signal aria-pressed:bg-signal aria-pressed:text-paper`}
            >
              Simulate drift: {drift ? "on" : "off"}
            </button>
          </div>
          <LoadingStatus on={switching}>Loading trace step</LoadingStatus>
          <div data-loading={switching}>
            <p className="mt-2 max-w-[62ch]"><span className="sk">{note}</span></p>
            <dl className="mt-5 grid grid-cols-[1.3fr_1fr_1fr_1fr] divide-x divide-rule border border-ink font-mono text-xs">
              {strip.map(([name, value]) => (
                <div key={name} className="min-w-0 px-2 py-2 sm:flex sm:justify-between sm:gap-2 sm:px-3">
                  <dt className="text-[11px] text-muted sm:text-xs">{name}</dt>
                  <dd className={`truncate font-medium ${fault && (name === "is_error" || name === "step status") ? "text-signal" : ""}`}><span className="sk">{value}</span></dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 space-y-5">
              {blocks.map(([path, value]) => (
                <div key={path} className="plate border border-edge">
                  <p className="border-b border-edge bg-raised px-4 py-3 font-mono text-xs text-code-dim">{path}</p>
                  <pre className="px-4 py-3.5 font-mono text-[13px] leading-[1.7] break-words whitespace-pre-wrap">
                    <code className="sk">{json(value)}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-y border-ink py-5" aria-live="polite">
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
                        <span className="sweep relative text-signal">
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

        <div className="mt-5 flex items-center justify-between gap-3">
          <button type="button" className={control} disabled={step === 0} onClick={() => setStep(step - 1)}>
            <Arrow to="left" />Back
          </button>
          <span className="label text-muted" aria-live="polite">Step {step + 1} of {STEPS.length}</span>
          <button
            type="button"
            className="label inline-flex min-h-11 items-center bg-ink px-5 text-paper hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
            disabled={step === STEPS.length - 1}
            onClick={() => setStep(step + 1)}
          >
            Next{step < STEPS.length - 1 && <span className="max-sm:hidden">: {STEPS[step + 1].title}</span>}<Arrow to="right" />
          </button>
        </div>

        <div className="mt-8 lg:hidden">{policies}</div>

        <p className="mt-8 max-w-[68ch] text-[15px] text-muted">
          Illustrative trace. Latch&apos;s <code className="font-mono text-[13px]">record_conversation()</code> and{" "}
          <code className="font-mono text-[13px]">replay()</code> generated it offline from a scripted model. Live trace
          recording has not been run yet.
        </p>
      </div>
    </div>
  );
}
