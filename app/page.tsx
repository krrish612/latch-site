import type { ReactNode } from "react";
import { Arrow } from "@/components/arrow";
import { CodeTabs } from "@/components/code-tabs";
import { CopyButton } from "@/components/copy-button";
import { SpecTable } from "@/components/spec-table";
import { StateSchematic } from "@/components/state-schematic";
import { TraceDemo } from "@/components/trace-demo";
import { ADRS, BUILD_LOG, CI_RUN, FAULTS, PROVIDERS, REPO, SPECS, X_URL } from "@/lib/content";
import { INSTALL } from "@/lib/snippets";

const NAV = [
  ["#interface", "Interface"],
  ["#trace", "Trace"],
  ["#postmortem", "Postmortem"],
  ["#matrix", "Matrix"],
  ["#adrs", "ADRs"],
];

const shell = "mx-auto max-w-[1240px] px-5 md:px-10";

function Section({ id, index, title, note, wide, children }: {
  id: string;
  index: string;
  title: ReactNode;
  note: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-ink py-14 lg:py-20">
      <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
        <div className={wide ? "contents" : "lg:col-span-3"}>
          <div className={wide ? "contents" : "lg:sticky lg:top-20"}>
            <p className={`label text-muted ${wide ? "lg:col-span-3" : "mb-5"}`}>{index}</p>
            <div className={wide ? "lg:col-span-9" : ""}>
              <h2 id={`${id}-title`} className="font-serif text-[2rem] leading-[1.08] tracking-[-0.02em] text-balance">{title}</h2>
              <p className="mt-4 max-w-[60ch] text-[15px] text-pretty text-muted">{note}</p>
            </div>
          </div>
        </div>
        <div className={`min-w-0 ${wide ? "lg:col-span-12" : "lg:col-span-9"}`}>{children}</div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-ink bg-paper">
        <div className={`${shell} flex min-h-14 items-center justify-between gap-6`}>
          <p className="flex items-center gap-3">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" strokeWidth="1.5">
              <path d="M5 1v12h12" className="stroke-ink" />
              <path d="M13 17V5H1" className="stroke-signal" />
            </svg>
            <span className="font-mono text-sm font-medium tracking-[0.08em]">LATCH</span>
            <span className="font-mono text-xs text-muted">v0.1 · 2c2e5c1</span>
          </p>
          <nav aria-label="Sections" className="max-lg:hidden">
            <ul className="flex gap-2">
              {NAV.map(([href, name]) => (
                <li key={href}>
                  <a href={href} className={`label flex min-h-11 items-center px-3 text-muted hover:text-ink ${name === "ADRs" ? "normal-case" : ""}`}>{name}</a>
                </li>
              ))}
            </ul>
          </nav>
          <a href={REPO} className="label link flex min-h-11 items-center">GitHub<Arrow to="out" /></a>
        </div>
      </header>

      <main className={shell}>
        <section aria-labelledby="hero-title" className="pt-12 lg:pt-16">
          <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <h1 id="hero-title" className="font-serif text-[2.75rem] leading-[1.02] tracking-[-0.025em] text-balance sm:text-6xl lg:text-[4.5rem]">
                Python tool calling without the <em>silent</em> failures.
              </h1>
              <p className="mt-6 max-w-[60ch] text-pretty">
                Latch builds tool schemas from typed Python functions, runs calls in parallel or alone as each tool’s policy
                says, and holds risky ones for approval. Every model request has a timeout, 429s are retried with jitter, and
                recorded traces replay offline, with no extra SDK dependencies.
              </p>
              <a href={REPO} className="mt-8 inline-flex min-h-12 items-center bg-ink px-6 font-medium text-paper hover:bg-muted">
                View source on GitHub<Arrow to="out" />
              </a>
              <div className="mt-10 flex max-w-xl items-start justify-between border-y border-rule">
                <pre tabIndex={0} aria-label="Install commands" className="min-w-0 overflow-x-auto py-3 font-mono text-[13px] leading-[1.65]"><code>{INSTALL}</code></pre>
                <CopyButton text={INSTALL} what="install commands" className="link -mr-4" />
              </div>
              <p className="mt-3 font-mono text-xs text-muted">PyPI “latch” is LatchBio. Install from GitHub.</p>
            </div>
            <div className="min-w-0 lg:col-span-5 lg:pl-8">
              <p className="label mb-4 text-muted">01 / One turn of the loop</p>
              <StateSchematic />
            </div>
          </div>
          <dl className="mt-14 grid border-t border-ink sm:grid-cols-5 lg:mt-16">
            {SPECS.map(([name, value]) => (
              <div key={name} className="flex gap-4 border-rule py-3 max-sm:border-b max-sm:last:border-b-0 sm:block sm:border-l sm:px-4 sm:py-4 sm:first:border-l-0 sm:first:pl-0">
                <dt className="label w-16 shrink-0 pt-0.5 text-muted">{name}</dt>
                <dd className="font-mono text-[13px] sm:mt-1">
                  {name === "CI" ? <a href={CI_RUN} className="link -my-3.5 inline-block py-3.5">{value}</a> : value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <Section
          id="interface"
          index="02 / Interface"
          title="Typed functions in. Strict payloads out."
          note="Groq's is the only model SDK Latch installs; add OpenAI's or Anthropic's yourself. The OpenAI example uses gpt-5.6-terra, which has not been run live."
        >
          <CodeTabs />
        </Section>

        <Section
          id="trace"
          index="03 / Trace & drift"
          title={<>Record once. See what <em>drifted</em>.</>}
          note="A trace keeps what the model sent and what each tool returned. Replay runs your current tools against it, without calling the model."
        >
          <TraceDemo />
        </Section>

        <Section
          wide
          id="postmortem"
          index="04 / Field report"
          title="What broke, and what fixed it."
          note="The first fault came from a live run. The rest came from reviewing the adapters against the real SDKs."
        >
          <SpecTable
            label="Faults and fixes"
            columns={[["PR", "w-[7%]"], ["Failure", "w-[27%]"], ["Cause & fix", "w-[36%]"], ["Proof", "w-[30%]"]]}
            rows={FAULTS.map((f) => [
              <a key="pr" href={`${REPO}/pull/${f.pr}`} className="link inline-block font-mono text-[13px] max-lg:-my-3 max-lg:py-3">#{f.pr}</a>,
              <span key="failure" className="font-medium text-signal">{f.failure}</span>,
              f.fix,
              <span key="proof" className="text-muted">{f.proof}</span>,
            ])}
          />
        </Section>

        <Section
          id="matrix"
          index="05 / Verification"
          title={<>What is <em>actually</em> verified.</>}
          note="Only Groq models have answered live. No OpenAI or Anthropic tool call has completed."
        >
          <SpecTable
            label="Provider verification"
            columns={[["Provider", "w-[19%]"], ["SDK", "w-[10%]"], ["Status", "w-[17%]"], ["Observed limits", ""]]}
            rows={PROVIDERS.map((p) => [
              <div key="name">
                <span className="block font-medium">{p.name}</span>
                <span className="block font-mono text-xs leading-5 text-muted">{p.api}</span>
              </div>,
              <span key="sdk" className="font-mono text-[13px]">{p.sdk}</span>,
              <span key="status" className={`label inline-block border px-2 py-0.5 whitespace-nowrap ${p.status === "Partly live" ? "border-ink" : "border-muted text-muted"}`}>{p.status}</span>,
              <dl key="facts" className="space-y-3">
                {p.facts.map(([name, text]) => (
                  <div key={name}>
                    <dt className="text-sm text-muted">{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>,
            ])}
          />

          <div id="adrs" className="mt-16 scroll-mt-6">
            <h3 className="font-serif text-2xl tracking-[-0.02em]">Architecture index</h3>
            <ol className="mt-5 border-t border-ink sm:columns-2 sm:gap-8">
              {ADRS.map(([file, name]) => (
                <li key={file} className="break-inside-avoid border-b border-rule">
                  <a href={`${REPO}/blob/main/docs/decisions/${file}`} className="flex min-h-12 items-center gap-4 hover:bg-wash">
                    <span className="font-mono text-[13px] text-muted">{file.slice(0, 2)}</span>
                    <span className="flex-1">{name}</span>
                    <Arrow to="out" />
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-5 flex flex-wrap gap-x-8 text-[15px]">
              <a href={BUILD_LOG} className="link inline-flex min-h-11 items-center">Build log<Arrow to="out" /></a>
              <a href={CI_RUN} className="link inline-flex min-h-11 items-center">CI run 52101637096<Arrow to="out" /></a>
            </p>
          </div>
        </Section>
      </main>

      <footer className={shell}>
        <div className="flex flex-col gap-x-8 gap-y-3 border-t border-ink py-8 text-[15px] lg:flex-row lg:items-baseline lg:justify-between">
          <p className="font-mono text-[13px]">LATCH v0.1 — PAUSED AT 2c2e5c1</p>
          <p>Built by Krish Tripathi</p>
          <p className="flex gap-6">
            <a href={REPO} className="link inline-flex min-h-11 items-center">GitHub<Arrow to="out" /></a>
            <a href={X_URL} className="link inline-flex min-h-11 items-center">X / @KrrishTripathi2<Arrow to="out" /></a>
          </p>
          <p className="text-muted">Note: “latch” on PyPI belongs to LatchBio.</p>
        </div>
      </footer>
    </>
  );
}
