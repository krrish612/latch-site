const PATHS = {
  out: "M3 9 9 3M4 3h5v5",
  down: "M6 1v10M2 7l4 4 4-4",
  left: "M11 6H1M5 2 1 6l4 4",
  right: "M1 6h10M7 2l4 4-4 4",
};

export function Arrow({ to }: { to: keyof typeof PATHS }) {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" className={`inline-block shrink-0 ${to === "left" ? "mr-1.5" : "ml-1.5"}`}>
      <path d={PATHS[to]} />
    </svg>
  );
}
