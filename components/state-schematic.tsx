const STAGES = [
  ["Model request", "60s timeout · 429 backoff"],
  ["Validate", "arguments against the type hints"],
  ["Policy gate", "parallel / exclusive / approval"],
  ["Tool", "5s timeout"],
  ["Result", "one per call, in order"],
];
const STEP = 70;
const HEIGHT = 46;
const INK = "stroke-ink";
const RED = "stroke-signal";

export function StateSchematic() {
  const middle = (i: number) => 1 + i * STEP + HEIGHT / 2;
  const bottom = 1 + 4 * STEP + HEIGHT;

  return (
    <svg
      viewBox="0 0 360 446"
      role="img"
      aria-labelledby="schematic-title schematic-desc"
      className="block w-full max-w-[440px] fill-none font-mono"
      strokeWidth="1"
    >
      <title id="schematic-title">One turn of the Latch loop</title>
      <desc id="schematic-desc">
        A model request, with a 60 second timeout and 429 backoff, leads to validation, then the policy gate, then the
        tool with its own 5 second timeout, then a result. A fault while validating, at the policy gate or in the tool
        also becomes a result. The model receives an error object in a role tool message. The trace, if recorded,
        stores is_error. The next turn starts with another model request.
      </desc>

      {STAGES.map(([name, detail], i) => {
        const y = 1 + i * STEP;
        return (
          <g key={name}>
            <rect x="22.5" y={y - 0.5} width="234" height={HEIGHT} className={INK} />
            <text x="34" y={y + 18} className="fill-ink text-[12px] font-medium tracking-[0.04em] uppercase">{name}</text>
            <text x="34" y={y + 35} className="fill-muted text-[11px]">{detail}</text>
            {i < 4 && <path d={`M139.5 ${y + HEIGHT}v${STEP - HEIGHT}m-4-6 4 6 4-6`} className={INK} />}
          </g>
        );
      })}

      {/* Faults from validate, policy gate and tool join one line into the result. */}
      <path
        d={`M257 ${middle(1)}h19V${middle(4)}h-19m6-4-6 4 6 4M257 ${middle(2)}h19M257 ${middle(3)}h19`}
        className={RED}
      />
      <text x="286" y={middle(2) + 4} className="fill-signal text-[11px]">any fault</text>

      {/* The result goes to two places. */}
      <path d={`M103.5 ${bottom}v32m-4-6 4 6 4-6M236.5 ${bottom}v32m-4-6 4 6 4-6`} className={INK} />
      {[
        { x: 22.5, name: "Model gets", ok: "role: \"tool\"", fault: "{\"error\": \"…\"}" },
        { x: 196.5, name: "Trace stores", ok: "is_error: false", fault: "is_error: true" },
      ].map(({ x, name, ok, fault }) => (
        <g key={name}>
          <rect x={x} y={bottom + 32.5} width="162" height="84" className={INK} />
          <text x={x + 11.5} y={bottom + 52} className="fill-ink text-[12px] font-medium tracking-[0.04em] uppercase">{name}</text>
          <text x={x + 11.5} y={bottom + 75} className="fill-ink text-[11px]">{ok}</text>
          <text x={x + 11.5} y={bottom + 98} className="fill-signal text-[11px]">{fault}</text>
        </g>
      ))}

      {/* Next turn. */}
      <path d={`M22 ${bottom + 74}H6.5V${middle(0)}H22m-6-4 6 4-6 4`} className={INK} />
    </svg>
  );
}
