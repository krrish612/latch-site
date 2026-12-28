import type { CSSProperties } from "react";
import { CopyButton } from "@/components/copy-button";
import { command, python } from "@/lib/highlight";
import { SHELLS, type Shell } from "@/lib/terminal-steps";

const delay = (d: number) => ({ "--d": d }) as CSSProperties;

/** Prompts and output are shown but never copied: COPY takes `run` as it is. */
export function Terminal({ shell, run, out, what, venv, inRepo = true, script, phase }: {
  shell: Shell;
  run: string;
  out?: string;
  what: string;
  venv?: boolean;
  inRepo?: boolean;
  /** `run` is one multi-line command, not one command per line. */
  script?: boolean;
  /** Where PLAY STEP is. Until a command is "done", its output is a skeleton. */
  phase?: "queued" | "running" | "done";
}) {
  const { session, prompt } = SHELLS.find((s) => s.id === shell)!;
  const lines = script ? [run] : run.split("\n");

  return (
    <div className="plate border border-edge">
      <div className="flex items-center justify-between border-b border-edge bg-raised pl-4">
        <span className="font-mono text-xs text-code-dim">{session} <span aria-hidden="true">/</span> {inRepo ? "Latch" : "~"}{phase === "running" && <span className="text-code-number"> · running…</span>}</span>
        <CopyButton key={run} text={run} what={what} className="text-plate-ink hover:bg-edge" />
      </div>
      <pre tabIndex={0} aria-label={what} className="max-h-[30rem] overflow-auto px-4 py-3.5 font-mono text-[13px] leading-[1.7]">
        {lines.map((line, i) => (
          <span key={i} className="block w-max">
            <span className="sk">
              <span aria-hidden="true" className="text-code-dim select-none">{venv && "(.venv) "}{prompt} </span>
              <code>{script ? python(line) : command(line)}</code>
            </span>
          </span>
        ))}
        {out && (
          <span key={phase} data-loading={phase === "queued" || phase === "running"} className="mt-2 block w-max text-code-dim">
            <span className="sr-only">Expected output: </span>
            {out.split("\n").map((line, i) => (
              <span key={i} style={delay(i)} className={`block ${phase === "done" ? "line" : ""}`}><span className="sk">{line}</span></span>
            ))}
          </span>
        )}
      </pre>
    </div>
  );
}
