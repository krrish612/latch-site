"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/components/skeleton";

const at = (vars: Record<string, string | number>) => vars as CSSProperties;
const svg = "block w-full fill-none font-mono";
const name = "fill-ink text-[12px] font-medium";
const small = "fill-muted text-[11.5px]";
const button = "label min-h-11 border px-4 disabled:cursor-not-allowed disabled:border-rule disabled:text-muted";

export function SchemaCompiler() {
  const [valid, setValid] = useState(false);
  const [sent, setSent] = useState(0);

  function send(next: boolean) {
    setValid(next);
    setSent(sent + 1);
  }

  return (
    <div>
    <svg viewBox="0 0 400 312" role="img" aria-label="A typed Python signature goes through function_to_tool and comes out as a JSON Schema and an argument check. A call with a number instead of text is refused; a call with text runs." className={svg} strokeWidth="1">
      <rect x=".5" y=".5" width="399" height="52" className="fill-plate stroke-edge" />
      <text x="16" y="31" className="text-[13px]">
        <tspan className="fill-code-keyword">def</tspan><tspan className="fill-plate-ink"> word_count(text: </tspan><tspan className="fill-code-number">str</tspan><tspan className="fill-plate-ink">) -&gt; </tspan><tspan className="fill-code-number">int</tspan><tspan className="fill-plate-ink">:</tspan>
      </text>
      <path d="M70 53 130 88H270L330 53" pathLength="1" className="draw stroke-ink" />
      <path d="M130 88v32h140V88" pathLength="1" className="draw stroke-ink" style={at({ "--d": 1 })} />
      <text x="200" y="108" textAnchor="middle" className={name}>function_to_tool</text>
      <path d="M160 120v14H94v16M240 120v14h66v16m-216-6 4 6 4-6m204 0 4 6 4-6" pathLength="1" className="draw stroke-ink" style={at({ "--d": 2 })} />

      <rect x=".5" y="150.5" width="188" height="161" className="fill-paper stroke-ink" />
      <text x="12" y="171" className={name}>JSON Schema</text>
      {['"properties": {', '  "text": {', '    "type": "string"', "  }", "},", '"required": ["text"]'].map((line, i) => (
        <text key={i} x="12" y={194 + i * 19} xmlSpace="preserve" className={small}>{line}</text>
      ))}

      {[["text", 128], ["str", 188]].map(([token, x], i) => (
        <g key={token} className="mover packet" style={{ offsetPath: `path("M${x} 40L${150 + i * 30} 88V120H160V134H94V150")`, "--s": `${900 + i * 260}ms` } as CSSProperties}>
          <rect x="-19.5" y="-9.5" width="39" height="19" className="fill-paper stroke-ink" />
          <text y="4" textAnchor="middle" className="fill-ink text-[11px]">{token}</text>
        </g>
      ))}

      <rect x="211.5" y="150.5" width="188" height="161" className="fill-paper stroke-ink" />
      <text x="223" y="171" className={name}>Argument check</text>
      <text x="223" y="200" className={small}>the model sends</text>
      <text x="223" y="222" className="fill-ink text-[12px]">{valid ? '{"text": "a b"}' : '{"text": 42}'}</text>
      <g key={`gate-${sent}`} className={sent && !valid ? "run" : ""}>
        <g className="recoil">
          <path d="M223 240.5h165" className="stroke-rule" />
          <rect x="223" y="238" width="165" height="5" className={`gate ${valid ? "gate-open fill-pass" : "fill-signal"}`} />
        </g>
      </g>
      <g key={sent} className={sent ? "run" : ""}>
        <g className="pop" style={at({ "--s": sent ? "900ms" : "700ms" })}>
          <path d={valid ? "m224 266 4 4 7-9" : "m224 262 8 8m0-8-8 8"} className={valid ? "stroke-pass" : "stroke-signal"} strokeWidth="1.5" />
          <text x="242" y="270" className={`text-[12px] font-medium ${valid ? "fill-pass" : "fill-signal"}`}>{valid ? "PASS: it runs" : "REJECT: not run"}</text>
          <text x="223" y="293" className={small}>{valid ? "word_count is called" : "should be a string"}</text>
        </g>
        {sent > 0 && (
          <g className="mover packet" style={{ offsetPath: `path("M320 218V${valid ? 268 : 230}")` }}>
            <rect x="-22.5" y="-8.5" width="45" height="17" className={`fill-paper ${valid ? "stroke-pass" : "stroke-signal"}`} />
            <text y="4" textAnchor="middle" className="fill-ink text-[11px]">{valid ? '"a b"' : "42"}</text>
          </g>
        )}
      </g>
    </svg>
      <div role="group" aria-label="Arguments to check" className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!valid} onClick={() => send(false)} className={`${button} border-ink aria-pressed:bg-ink aria-pressed:text-paper`}>Send a number</button>
        <button type="button" aria-pressed={valid} onClick={() => send(true)} className={`${button} border-ink aria-pressed:bg-ink aria-pressed:text-paper`}>Send text</button>
      </div>
      <p role="status" className="sr-only">{sent > 0 && (valid ? "Valid. The function runs." : "Refused: text should be a string.")}</p>
    </div>
  );
}

// Seconds of drawing time. Rows follow executor.py: approval is asked before anything starts, identical
// cached calls wait and reuse, a sync_group runs in order, and an exclusive call waits for all of them.
const LANES = [
  { call: 'get_weather("Paris")', policy: "parallel", start: 0, length: 1.2 },
  { call: 'get_weather("Tokyo")', policy: "parallel", start: 0, length: 1.8 },
  { call: 'get_weather("Paris")', policy: "cache", start: 1.2, length: 0 },
  { call: 'post_entry("rent")', policy: "sync_group", start: 0, length: 0.9 },
  { call: 'post_entry("food")', policy: "sync_group", start: 0.9, length: 1.1 },
  { call: "delete_note(7)", policy: "exclusive", start: 2, length: 0.8 },
];
const X = 166;
const SCALE = 82;
// From the end of the first Paris call, around the Tokyo bar, to the call that reuses its result.
const CACHE_ARC = "M265 44C341 44 341 108 268 110";

export function Scheduler() {
  const [state, setState] = useState<"idle" | "asking" | "approved" | "denied">("idle");
  // Seconds into the simulated turn. Null means finished.
  const [clock, setClock] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const asking = state === "asking";
  const denied = state === "denied";
  const running = clock !== null;
  // executor.py counts a call when it starts. A cached result does not count.
  const left = asking ? 5 : 3;

  useEffect(() => {
    if (!running) return;
    const end = denied ? 2 : 2.8;
    const began = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const seconds = (now - began) / 1000;
      setClock(seconds < end ? Math.max(0, seconds) : null);
      if (seconds < end) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, denied]);

  function answer(next: "approved" | "denied") {
    setState(next);
    setClock(reduced ? null : 0);
  }

  const status = {
    idle: "delete_note needs approval. Run the simulation to answer for it.",
    asking: "Paused. Nothing in the turn starts until you answer: delete_note(7)?",
    approved: "Approved. The other calls run first, then delete_note runs alone.",
    denied: "Denied. The other calls run, and the model gets an error for delete_note.",
  }[state];

  return (
    <div>
      <svg viewBox="0 0 400 294" role="img" aria-label="Six tool calls in one turn, with simulated times. Two parallel calls start together. A repeated call waits and reuses the first result. Two calls in one sync group run in order. An exclusive call waits for all the others. The two weather calls that ran use two of the five that max_calls allows; the reused result does not count." className={svg} strokeWidth="1">
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0v6" className="stroke-muted" strokeWidth="1.5" opacity=".45" />
          </pattern>
        </defs>
        <text x="1" y="13" className={small}>call</text>
        <text x={X} y="13" className={small}>time, simulated</text>
        <path d="M0 22.5h400" className="stroke-ink" />
        {LANES.map(({ call, policy, start, length }, i) => {
          const y = 30 + i * 38;
          const x = X + start * SCALE;
          const last = policy === "exclusive";
          const refused = last && denied;
          const now = asking ? -1 : (clock ?? Infinity);
          const queued = now < start;
          const finished = now >= start + length;
          const elapsed = Math.round(Math.min(now - start, length) * 1000);
          const locked = queued && (last || policy === "sync_group");
          return (
            <g key={i}>
              <text x="1" y={y + 12} className="fill-ink text-[11.5px]">{call}</text>
              <text x="1" y={y + 26} className="fill-muted text-[10.5px]">{last ? "exclusive + approval" : policy}</text>
              <path d={`M0 ${y + 34.5}h400`} className="stroke-rule" />
              {start > 0 && !refused && !(last && asking) && (
                <path d={`M${X} ${y + 14}H${x - (locked ? 16 : 0)}`} strokeDasharray="2 4" className={`stroke-muted ${locked ? "lockdash" : ""}`} />
              )}
              {locked && !refused && !asking && (
                <path d={`M${x - 12.5} ${y + 13.5}h9v7h-9zM${x - 10.5} ${y + 13}v-2.5a2.5 2.5 0 0 1 5 0v2.5`} className="stroke-ink" />
              )}
              {length === 0 && finished && (
                <g className={state === "idle" ? "" : "run"}>
                  <path d={CACHE_ARC} strokeDasharray="3 3" className="stroke-pass" />
                  <rect x="-4" y="-4" width="8" height="8" className="mover packet fill-pass" style={{ offsetPath: `path("${CACHE_ARC}")` }} />
                  <path d={`M${x} ${y + 3}v22`} className="stroke-pass" strokeWidth="3" />
                  <text x={x + 9} y={y + 18} className="fill-pass text-[10.5px]">reused, not run</text>
                </g>
              )}
              {length > 0 && !refused && !(last && asking) && (finished ? (
                <g>
                  <rect x={x} y={y + 5} width={length * SCALE} height="18" className={last ? "fill-amber" : "fill-pass"} />
                  <path d={`m${x + 7} ${y + 14} 3 3 5-6`} strokeWidth="1.5" className="stroke-on-accent" />
                  <text x={x + 20} y={y + 18} className="fill-on-accent text-[10.5px]">{length * 1000} ms</text>
                </g>
              ) : (
                <g>
                  <rect x={x + 0.5} y={y + 5.5} width={length * SCALE - 1} height="17" className="fill-bone stroke-rule" />
                  <rect x={x + 0.5} y={y + 5.5} width={length * SCALE - 1} height="17" fill="url(#hatch)" className="inflight" />
                  {!queued && (
                    <>
                      <rect x={x} y={y + 20} width={length * SCALE} height="3" className={`from-left ${last ? "fill-amber" : "fill-pass"}`} style={{ transform: `scaleX(${(now - start) / length})` }} />
                      <text x={x + 5} y={y + 16.5} stroke="var(--color-bone)" strokeWidth="4" paintOrder="stroke" className="fill-ink text-[10.5px] tabular-nums">{elapsed} ms</text>
                    </>
                  )}
                </g>
              ))}
              {refused && (
                <text x={x - 4} y={y + 18} textAnchor="end" className="fill-signal text-[11.5px]">{'{"error": …}'}</text>
              )}
              {asking && last && (
                <g>
                  <path d={`M${X + 4} ${y + 5}v18m7-18v18`} className="inflight stroke-amber" strokeWidth="3" />
                  <text x={X + 22} y={y + 18} className="fill-ink text-[11.5px]">waiting for you</text>
                </g>
              )}
            </g>
          );
        })}
        <text x="1" y="270" className="fill-ink text-[11.5px]">get_weather</text>
        <text x="1" y="284" className="fill-muted text-[10.5px]">max_calls=5</text>
        <rect x={X + 0.5} y="264.5" width="70" height="13" className="fill-paper stroke-ink" />
        <rect x={X + 1} y="265" width="69" height="12" className="gauge from-left fill-ink" style={{ transform: `scaleX(${left / 5})` }} />
        <text x={X + 80} y="275" className={small}>{left} left{left < 5 && ", reuse is free"}</text>
      </svg>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => { setState("asking"); setClock(null); }} className={`${button} border-ink bg-ink text-paper hover:bg-muted`}>Run simulation</button>
        <button type="button" disabled={!asking} onClick={() => answer("approved")} className={`${button} border-pass text-pass hover:bg-wash`}>Approve</button>
        <button type="button" disabled={!asking} onClick={() => answer("denied")} className={`${button} border-signal text-signal hover:bg-wash`}>Deny</button>
      </div>
      <p aria-live="polite" className="mt-3 min-h-12 text-[15px]">{status}</p>
    </div>
  );
}

const S = 6.6; // pixels per second: every bar is to scale

export function TimeoutTimeline() {
  const [paused, setPaused] = useState(false);
  let x = 0;
  const waits = [1, 2, 4, 8, 16].map((seconds) => {
    const wait = { seconds, x };
    x += seconds * S + 14;
    return wait;
  });
  return (
    <div data-paused={paused}>
    <svg viewBox="0 0 400 284" role="img" aria-label="Drawn to scale: one model request may take 60 seconds. The five retry waits are random, from 0 up to 1, 2, 4, 8 and 16 seconds. One tool call may take 5 seconds, and all calls of a turn 15 seconds." className={svg} strokeWidth="1">
      <text x="0" y="14" className={name}>Model request: 60s each</text>
      <rect x="0" y="24" width={60 * S} height="20" className="grow fill-ink" style={at({ "--t": "900ms" })} />

      <text x="0" y="78" className={name}>429 waits: random, from 0 up to</text>
      {waits.map((wait, i) => (
        <g key={wait.seconds} className="pop" style={at({ "--s": "700ms", "--d": i })}>
          <rect x={wait.x} y="92" width={wait.seconds * S} height="13" className="fill-amber" opacity=".22" />
          <rect x={wait.x} y="92" width={wait.seconds * S} height="13" className="mover lit fill-amber" style={at({ "--s": `${wait.x / (5 * S)}s` })} />
          <path d={`M${wait.x + 0.75} 88v21m0-10.5h${wait.seconds * S - 1.5}m0-10.5v21`} className="stroke-amber" strokeWidth="1.5" />
          <text x={wait.x} y="125" className="fill-muted text-[11px]">{wait.seconds}s</text>
        </g>
      ))}

      {/* 12 seconds of animation stand for 60: the head crosses once while the 5s tool clock runs out 12 times. */}
      <path d="M0 18v32M0 84v29M0 244v17" className="mover timehead stroke-signal" strokeWidth="2" />

      <path d="M0 146.5h400" className="stroke-ink" />
      <text x="0" y="172" className={name}>Tool call: 5s</text>
      <rect x=".5" y="182.5" width={5 * S - 1} height="19" className="fill-paper stroke-pass" />
      <rect x="0" y="182" width={5 * S} height="20" className="tool-loop fill-pass" />
      <text x="120" y="172" className={name}>All calls of a turn: 15s</text>
      <rect x="120.5" y="182.5" width={15 * S} height="19" className="fill-paper stroke-pass" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={120 + i * 5 * S} y="182" width={5 * S - 2} height="20" className="grow fill-pass" style={at({ "--s": `${1500 + i * 300}ms`, "--t": "300ms" })} />
      ))}

      <path d={`M0 252.5h${60 * S}M.5 248v9M${30 * S} 248v9M${60 * S - 0.5} 248v9`} className="stroke-muted" />
      <text x="0" y="275" className="fill-muted text-[11px]">0s</text>
      <text x={30 * S} y="275" textAnchor="middle" className="fill-muted text-[11px]">30s</text>
      <text x={60 * S} y="275" textAnchor="end" className="fill-muted text-[11px]">60s</text>
    </svg>
      <button type="button" onClick={() => setPaused(!paused)} className={`${button} mt-3 border-ink hover:bg-wash motion-reduce:hidden`}>{paused ? "Run the clock" : "Pause the clock"}</button>
    </div>
  );
}

export function TracePipeline() {
  const [runs, setRuns] = useState(0);

  return (
    <div>
    <svg viewBox="0 0 400 262" role="img" aria-label="A conversation is recorded, the API key is replaced with REDACTED, and the result is saved as trace.json. Replay runs the current tools against it and reports a match or drift." className={svg} strokeWidth="1">
      <rect x=".5" y=".5" width="180" height="92" className="fill-paper stroke-ink" />
      <text x="12" y="22" className={name}>Conversation</text>
      <text x="12" y="46" className={small}>prompt, tool calls,</text>
      <text x="12" y="62" className={small}>results</text>
      <text x="12" y="81" className={small}>key: gsk_••••</text>

      <path d="M181 46h38m-6-4 6 4-6 4" pathLength="1" className="draw stroke-ink" />

      <rect x="219.5" y=".5" width="180" height="92" className="fill-paper stroke-ink" />
      <text x="231" y="22" className={name}>trace.json</text>
      <text x="231" y="46" className={small}>the same, in plain</text>
      <text x="231" y="62" className={small}>text, except</text>
      <text x="231" y="81" className={small}>key: gsk_••••</text>
      <g key={runs} className={runs ? "run" : ""}>
        <rect x="264" y="69" width="82" height="16" className="grow fill-ink" style={at({ "--s": "700ms", "--t": "500ms" })} />
        <text x="305" y="81" textAnchor="middle" className="pop fill-paper text-[11.5px]" style={at({ "--s": "1150ms" })}>[REDACTED]</text>
        <path d="M264 64v26" className="mover beam stroke-signal" strokeWidth="2" />
      </g>

      <path d="M309 93v36m-4-6 4 6 4-6" pathLength="1" className="draw stroke-ink" style={at({ "--d": 5 })} />
      <rect x="219.5" y="129.5" width="180" height="44" className="fill-paper stroke-ink" />
      <text x="231" y="156" className={name}>replay()</text>
      <rect x=".5" y="129.5" width="180" height="44" className="fill-paper stroke-ink" />
      <text x="12" y="156" className={name}>Your current tools</text>
      <path d="M181 151h38m-6-4 6 4-6 4" pathLength="1" className="draw stroke-ink" style={at({ "--d": 5 })} />

      <path d="M309 174v16M309 190H90v22m-4-6 4 6 4-6M309 190v22m-4-6 4 6 4-6" pathLength="1" className="draw stroke-ink" style={at({ "--d": 7 })} />
      <g className="pop" style={at({ "--s": "1900ms" })}>
        <rect x=".5" y="212.5" width="180" height="44" className="fill-paper stroke-pass" />
        <g className="blink" style={at({ "--s": "2200ms" })}>
          <path d="m13 235 4 4 7-9" className="stroke-pass" strokeWidth="1.5" />
          <text x="32" y="239" className="fill-pass text-[12px] font-medium">MATCH: same output</text>
        </g>
      </g>
      <g className="pop" style={at({ "--s": "2100ms" })}>
        <rect x="219.5" y="212.5" width="180" height="44" className="fill-paper stroke-signal" />
        <g className="blink" style={at({ "--s": "2400ms" })}>
          <path d="m232 230 8 8m0-8-8 8" className="stroke-signal" strokeWidth="1.5" />
          <text x="250" y="239" className="fill-signal text-[12px] font-medium">DRIFT: what changed</text>
        </g>
      </g>
    </svg>
      <button type="button" onClick={() => setRuns(runs + 1)} className={`${button} mt-3 border-ink hover:bg-wash motion-reduce:hidden`}>Redact again</button>
    </div>
  );
}
