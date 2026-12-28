"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Arrow } from "@/components/arrow";
import { CopyButton } from "@/components/copy-button";
import { LoadingStatus, useSwitching } from "@/components/skeleton";
import { Tabs } from "@/components/tabs";
import { Terminal } from "@/components/terminal";
import { Troubleshooting } from "@/components/troubleshooting";
import { python } from "@/lib/highlight";
import { pick, SHELLS, STEPS, writeFile } from "@/lib/terminal-steps";

const two = (n: number) => String(n).padStart(2, "0");
const RUNNING_MS = 550;
const PRINT_MS = 450;
const control = "label inline-flex min-h-11 items-center border border-ink px-4 hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

export function TerminalGuide() {
  // Start on the visitor's own shell. The server cannot know it, so it renders PowerShell.
  const detected = useSyncExternalStore(() => () => {}, () => (navigator.userAgent.includes("Windows") ? 0 : 1), () => 0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const [done, setDone] = useState<number[]>([]);
  // PLAY STEP position: block n is running at 2n and has printed at 2n + 1. Null when nothing plays.
  const [beat, setBeat] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const shellIndex = chosen ?? detected;
  const shell = SHELLS[shellIndex].id;
  const { title, intro, blocks, note, venv, inRepo } = STEPS[step];

  const switching = useSwitching(`${step}-${shell}`);
  const isDone = done.includes(step);

  useEffect(() => {
    if (beat === null) return;
    const timer = setTimeout(() => {
      if (beat + 1 < blocks.length * 2) return setBeat(beat + 1);
      setBeat(null);
      setDone((d) => (d.includes(step) ? d : [...d, step]));
    }, beat % 2 ? PRINT_MS : RUNNING_MS);
    return () => clearTimeout(timer);
  }, [beat, blocks.length, step]);

  function phase(block: number) {
    if (beat === null) return undefined;
    if (beat < block * 2) return "queued";
    return beat === block * 2 ? "running" : "done";
  }

  function open(next: number) {
    setStep(next);
    setBeat(null);
    setVisited((v) => (v.includes(next) ? v : [...v, next]));
  }

  function chooseShell(next: number) {
    setChosen(next);
    setBeat(null);
  }

  function turn(next: number) {
    open(next);
    panel.current?.scrollIntoView({ block: "start" });
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <div>
      <div className="border border-ink">
        <Tabs
          id="shell"
          label="Your terminal"
          active={shellIndex}
          onSelect={chooseShell}
          items={SHELLS.map((s) => (
            <span key={s.id} className="block">
              <span className="block font-mono text-[13px] font-medium sm:text-sm">{s.tab}</span>
              <span className="block text-xs text-muted sm:text-[13px]">{s.os}</span>
            </span>
          ))}
          className="grid grid-cols-3 divide-x divide-rule"
          tabClassName="min-h-16 px-3 py-2 text-left hover:bg-wash aria-selected:bg-wash sm:px-5"
          barClassName="bg-signal"
        />
      </div>

      {/* The shell tabs change every command below, so this whole area is their panel. */}
      <div id="shell-panel" role="tabpanel" aria-labelledby={`shell-tab-${shellIndex}`}>
        <div className="mt-8 grid gap-x-8 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-20">
              <Tabs
                id="step"
                label="Setup steps"
                rail
                active={step}
                onSelect={open}
                items={STEPS.map((s, i) => (
                  <span key={s.title} className="flex items-center gap-4 max-lg:justify-center">
                    <span className="font-mono text-[13px] tabular-nums">{two(i + 1)}</span>
                    <span className="flex-1 text-[15px] max-lg:sr-only">{s.title}</span>
                    {done.includes(i) ? (
                      <>
                        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" strokeWidth="1.5" className="stroke-pass max-lg:hidden">
                          <path d="m1.5 6.5 3 3 6-7" />
                        </svg>
                        <span className="sr-only">, done</span>
                      </>
                    ) : visited.includes(i) && i !== step && (
                      <>
                        <span aria-hidden="true" className="mr-1 size-1 bg-muted max-lg:hidden" />
                        <span className="sr-only">, visited</span>
                      </>
                    )}
                  </span>
                ))}
                className="grid grid-cols-4 gap-px border border-rule bg-rule lg:auto-rows-fr lg:grid-cols-1 lg:gap-0 lg:border-0 lg:border-l lg:bg-transparent"
                tabClassName="min-h-12 bg-paper px-4 text-left text-muted hover:bg-wash hover:text-ink aria-selected:text-ink aria-selected:font-medium max-lg:aria-selected:bg-ink max-lg:aria-selected:text-paper"
                barClassName="bg-signal"
              />
            </div>
          </div>

          <div ref={panel} id="step-panel" role="tabpanel" aria-labelledby={`step-tab-${step}`} className="min-w-0 scroll-mt-20 lg:col-span-8">
            <LoadingStatus on={switching}>Loading step</LoadingStatus>
            <div data-loading={switching}>
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                <h3 ref={heading} tabIndex={-1} className="font-serif text-[1.75rem] leading-[1.1] tracking-[-0.02em] outline-none">
                  <span className="sr-only">Step {step + 1}: </span><span className="sk">{title}</span>
                </h3>
                <div className="flex gap-2">
                  <button type="button" aria-pressed={isDone} onClick={() => setDone(isDone ? done.filter((i) => i !== step) : [...done, step])} className={`${control} aria-pressed:border-pass aria-pressed:text-pass`}>
                    {isDone ? "Done" : "Mark done"}
                  </button>
                  <button type="button" onClick={() => setBeat(beat === null ? 0 : null)} className={`${control} motion-reduce:hidden`}>
                    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" className="mr-2 fill-current"><path d={beat === null ? "M1 0v10l8-5z" : "M1 1h8v8H1z"} /></svg>
                    {beat === null ? "Play step" : "Stop"}
                  </button>
                </div>
              </div>
              <p className="mt-2 max-w-[62ch]"><span className="sk">{intro}</span></p>

              <ol className="mt-6 space-y-8">
                {blocks.map((block, i) => {
                  const { about, run, file, out, tag } = block;
                  return (
                    <li key={about}>
                      <p className="mb-3 flex max-w-[68ch] flex-wrap items-baseline gap-x-3 gap-y-2 text-[15px]">
                        {tag && (
                          <span className={`label border px-2 py-0.5 whitespace-nowrap ${tag === "Uses Groq quota" ? "border-signal text-signal" : "border-muted text-muted"}`}>{tag}</span>
                        )}
                        <span className="min-w-[16rem] flex-1"><span className="sk">{about}</span></span>
                      </p>
                      <Terminal
                        shell={shell}
                        run={file ? writeFile(file, shell) : pick(run!, shell)}
                        out={out && pick(out, shell)}
                        what={file ? `the command that creates ${file.name}` : "commands"}
                        venv={venv}
                        inRepo={inRepo}
                        script={!!file && shell !== "cmd"}
                        phase={phase(i)}
                      />
                      {file && shell === "cmd" && (
                        <div className="plate mt-3 border border-edge">
                          <div className="flex items-center justify-between border-b border-edge bg-raised pl-4">
                            <span className="font-mono text-xs text-code-dim">{file.name}: paste into Notepad and save</span>
                            <CopyButton text={file.body} what={file.name} className="text-plate-ink hover:bg-edge" />
                          </div>
                          <pre tabIndex={0} aria-label={file.name} className="max-h-[30rem] overflow-auto px-4 py-3.5 font-mono text-[13px] leading-[1.7]"><code className="sk">{python(file.body)}</code></pre>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>

              {note && <p className="mt-6 max-w-[68ch] border-t border-rule pt-4 text-[15px] text-muted"><span className="sk">{note}</span></p>}
            </div>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-ink pt-5">
              <button type="button" className={control} disabled={step === 0} onClick={() => turn(step - 1)}>
                <Arrow to="left" />Back
              </button>
              <span className="label text-muted" aria-live="polite">Step {step + 1} of {STEPS.length}</span>
              {step < STEPS.length - 1 ? (
                <button type="button" className="label inline-flex min-h-11 items-center bg-ink px-5 text-paper hover:bg-muted" onClick={() => turn(step + 1)}>
                  Next<span className="max-sm:hidden">: {STEPS[step + 1].title}</span><Arrow to="right" />
                </button>
              ) : (
                <a href="#how" className="label inline-flex min-h-11 items-center bg-ink px-5 text-paper hover:bg-muted">How it works<Arrow to="right" /></a>
              )}
            </div>
          </div>
        </div>
        <Troubleshooting shell={shell} />
      </div>
    </div>
  );
}
