"use client";

import { useState, type CSSProperties } from "react";

const STATIONS = [
  ["Model request", "60s timeout · 429 backoff"],
  ["Validate", "arguments vs. type hints"],
  ["Policy gate", "parallel / exclusive / approval"],
  ["Tool", "5s timeout"],
  ["Result", "one per call, in order"],
];
const STEP = 62;
const HEIGHT = 44;
const top = (i: number) => 1 + i * STEP;
const middle = (i: number) => top(i) + HEIGHT / 2;
const bottom = top(4) + HEIGHT;
const END = bottom + 118;
// Both routes end back at the model request. The flow-* keyframes in globals.css know where the stations are on them.
const HOME = `H104V${bottom + 76}H6.5V${middle(0)}H22`;
const ROUTES = {
  ok: `M144 ${middle(0)}V${middle(4)}${HOME}`,
  fault: `M144 ${middle(0)}V${middle(3)}H286V${middle(4)}${HOME}`,
};
const TO_TRACE = `M236 ${middle(4)}V${bottom + 76}`;
const BRANCHES = `M266 ${middle(1)}h20V${middle(4)}h-20M266 ${middle(2)}h20M266 ${middle(3)}h20`;

export function StateSchematic() {
  const [paused, setPaused] = useState(false);
  const [path, setPath] = useState<keyof typeof ROUTES>("ok");
  const fault = path === "fault";

  return (
    <figure data-paused={paused}>
      <div className="flex flex-wrap items-center gap-x-1">
        <figcaption className="label mr-auto text-muted">One turn of the loop</figcaption>
        <div role="group" aria-label="Path to show" className="relative grid grid-cols-2" style={{ "--n": 2, "--i": fault ? 1 : 0 } as CSSProperties}>
          <button type="button" aria-pressed={!fault} onClick={() => setPath("ok")} className="label min-h-11 px-2.5 text-muted hover:text-ink aria-pressed:text-ink">OK path</button>
          <button type="button" aria-pressed={fault} onClick={() => setPath("fault")} className="label min-h-11 px-2.5 text-muted hover:text-ink aria-pressed:text-ink">Fault path</button>
          <span aria-hidden="true" className={`tab-bar ${fault ? "bg-signal" : "bg-pass"}`} />
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="label inline-flex min-h-11 items-center gap-2 px-2 hover:text-signal motion-reduce:hidden"
        >
          <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" className="fill-current">
            <path d={paused ? "M1 0v10l8-5z" : "M1 0h3v10H1zM6 0h3v10H6z"} />
          </svg>
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <div className="board p-3 sm:px-5 sm:py-4">
        <svg viewBox={`0 0 360 ${END}`} role="img" aria-labelledby="schematic-desc" className="block w-full fill-none font-mono" strokeWidth="1">
          <desc id="schematic-desc">
            A model request, with a 60 second timeout and 429 backoff, leads to validation, then the policy gate, then
            the tool with its own 5 second timeout, then a result. A fault while validating, at the gate or in the tool
            also becomes a result. The model receives an error object in a role tool message. The trace, if recorded,
            stores is_error. The next turn starts with another model request.
          </desc>

          {/* Wires first; the filled stations cover them, so a signal passes behind each one. */}
          <path d={ROUTES.ok} pathLength="1" className="blueprint stroke-ink" />
          <path d={TO_TRACE} pathLength="1" className="blueprint stroke-ink" />
          <path d={BRANCHES} strokeDasharray="4 2" className={`stroke-signal ${fault ? "lockdash" : ""}`} />
          <path key={path} d={ROUTES[path]} pathLength="1" strokeWidth="2.5" className={`blueprint ${fault ? "stroke-signal" : "stroke-pass"}`} />
          <g key={`${path}-packets`} className={fault ? "fill-signal" : "fill-pass"}>
            <rect x="-5" y="-5" width="10" height="10" className={`mover flow ${fault ? "flow-fault" : "flow-ok"}`} style={{ offsetPath: `path("${ROUTES[path]}")` }} />
            <rect x="-4.5" y="-4.5" width="9" height="9" className="mover flow flow-trace" style={{ offsetPath: `path("${TO_TRACE}")` }} />
          </g>

          {STATIONS.map(([name, detail], i) => (
            <g key={name}>
              <rect x="22.5" y={top(i) - 0.5} width="244" height={HEIGHT} pathLength="1" className="blueprint fill-paper stroke-ink" style={{ "--d": i } as CSSProperties} />
              <text x="33" y={top(i) + 19} className="fill-ink text-[12.5px] font-medium tracking-[0.04em] uppercase">{name}</text>
              <text x="33" y={top(i) + 35} className="fill-muted text-[11.5px]">{detail}</text>
              <text x="252" y={top(i) + 19} textAnchor="middle" className="fill-muted text-[11.5px]">{i + 1}</text>
              <path
                key={path}
                d={`M243 ${top(i) + 15}a9 9 0 1 0 18 0a9 9 0 1 0-18 0m-3 0h6m12 0h6m-12-12v6m0 12v6`}
                strokeWidth="1.25"
                className={`mover station-ring ${fault && i > 2 ? "stroke-signal" : "stroke-pass"}`}
                style={{ "--d": i } as CSSProperties}
              />
              {i > 0 && <path d={`m140 ${top(i) - 7} 4 6 4-6`} className="stroke-ink" />}
            </g>
          ))}
          <path d={`m272 ${middle(4) - 4}-6 4 6 4`} className="stroke-signal" />
          <path d={`m16 ${middle(0) - 4} 6 4-6 4M100 ${bottom + 27}l4 6 4-6M232 ${bottom + 27}l4 6 4-6`} className="stroke-ink" />
          <text x="276" y={middle(1) - 10} className="fill-signal text-[11.5px]">any fault</text>

          {[
            { x: 22.5, name: "Model gets", ok: "role: \"tool\"", fault: "{\"error\": \"…\"}" },
            { x: 196.5, name: "Trace stores", ok: "is_error: false", fault: "is_error: true" },
          ].map(({ x, name, ok, fault }) => (
            <g key={name}>
              <rect x={x} y={bottom + 33.5} width="162" height="84" pathLength="1" className="blueprint fill-paper stroke-ink" style={{ "--d": 5 } as CSSProperties} />
              <text x={x + 10.5} y={bottom + 53} className="fill-ink text-[12.5px] font-medium tracking-[0.04em] uppercase">{name}</text>
              <text x={x + 10.5} y={bottom + 77} className="fill-ink text-[11.5px]">{ok}</text>
              <text x={x + 10.5} y={bottom + 100} className="fill-signal text-[11.5px]">{fault}</text>
            </g>
          ))}
        </svg>
      </div>
    </figure>
  );
}
