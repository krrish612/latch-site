"use client";

import { useState } from "react";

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

export function StateSchematic() {
  const [paused, setPaused] = useState(false);

  return (
    <figure data-paused={paused}>
      <div className="flex items-center justify-between gap-4">
        <figcaption className="label text-muted">One turn of the loop</figcaption>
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
          <path d={`M144 ${middle(0)}V${middle(4)}M104 ${middle(4)}V${bottom + 34}M236 ${middle(4)}V${bottom + 34}`} className="stroke-ink" />
          <path d={`M22 ${bottom + 76}H6.5V${middle(0)}H22`} className="stroke-ink" />
          <path d={`M266 ${middle(1)}h20V${middle(4)}h-20M266 ${middle(2)}h20M266 ${middle(3)}h20`} className="stroke-signal" />
          <path d={`M144 ${middle(0)}V${middle(4)}H104V${bottom + 76}H6.5V${middle(0)}H22`} pathLength="100" strokeWidth="4" className="signal signal-ok stroke-pass" />
          <path d={`M144 ${middle(0)}V${middle(3)}H286V${middle(4)}H104V${bottom + 60}`} pathLength="100" strokeWidth="4" className="signal signal-fault stroke-signal" />

          {STATIONS.map(([name, detail], i) => (
            <g key={name}>
              <rect x="22.5" y={top(i) - 0.5} width="244" height={HEIGHT} className="fill-paper stroke-ink" />
              <text x="33" y={top(i) + 19} className="fill-ink text-[12.5px] font-medium tracking-[0.04em] uppercase">{name}</text>
              <text x="33" y={top(i) + 35} className="fill-muted text-[11.5px]">{detail}</text>
              <text x="257" y={top(i) + 19} textAnchor="end" className="fill-muted text-[11.5px]">{i + 1}</text>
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
              <rect x={x} y={bottom + 33.5} width="162" height="84" className="fill-paper stroke-ink" />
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
