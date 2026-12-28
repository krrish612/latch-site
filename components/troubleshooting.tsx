import { Terminal } from "@/components/terminal";
import { pick, TROUBLES, type Shell } from "@/lib/terminal-steps";

export function Troubleshooting({ shell }: { shell: Shell }) {
  return (
    <div className="mt-16 grid gap-x-8 gap-y-5 lg:grid-cols-12">
      <h3 className="font-serif text-2xl tracking-[-0.02em] lg:col-span-4">When something goes wrong</h3>
      <div className="border-t border-ink lg:col-span-8">
        {TROUBLES.map(({ problem, answer, run }) => (
          <details key={problem} className="group border-b border-rule">
            <summary className="flex min-h-12 list-none items-center justify-between gap-4 py-2.5 font-medium hover:bg-wash [&::-webkit-details-marker]:hidden">
              {problem}
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" className="marker mr-1 shrink-0 group-open:rotate-45">
                <path d="M6 1v10M1 6h10" />
              </svg>
            </summary>
            <div className="fade pt-1 pb-6">
              <p className="mb-4 max-w-[62ch] text-[15px]">{answer}</p>
              {run && <Terminal shell={shell} run={pick(run, shell)} what="the fix" />}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
