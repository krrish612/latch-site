// Two hooks that hold each other, with the pin between them.
export const HOOK_A = "M4 2v14h12v-6";
export const HOOK_B = "M20 22V8H8v6";
export const PIN = "M12 10.5v3";

export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth="2">
      <path d={HOOK_A} stroke="currentColor" />
      <path d={HOOK_B} className="stroke-signal" />
      <path d={PIN} stroke="currentColor" />
    </svg>
  );
}
