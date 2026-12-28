import type { CSSProperties, ReactNode } from "react";
import { Arrow } from "@/components/arrow";
import { CodeTabs } from "@/components/code-tabs";
import { CopyButton } from "@/components/copy-button";
import { FaultTable } from "@/components/fault-table";
import { Mark } from "@/components/mark";
import { Reveal } from "@/components/reveal";
import { SpecTable } from "@/components/spec-table";
import { StateSchematic } from "@/components/state-schematic";
import { SchemaCompiler, Scheduler, TimeoutTimeline, TracePipeline } from "@/components/subsystem-graphics";
import { TerminalGuide } from "@/components/terminal-guide";
import { SnowToggle } from "@/components/snow-toggle";
import { Snowfall } from "@/components/snowfall";
import { ThemeToggle } from "@/components/theme-toggle";
import { TraceDemo } from "@/components/trace-demo";
import { ADRS, BUILD_LOG, CI_RUN, LICENSE, PROVIDERS, REPO, SPECS, X_URL } from "@/lib/content";

const NAV = [
  ["#start", "Start"],
  ["#how", "How it works"],
  ["#code", "Code"],
  ["#trace", "Trace"],
  ["#status", "Status"],
];
const CLONE = "git clone https://github.com/krrish612/Latch.git";

const PLATES = [
  {
    title: "Your function is the schema",
    text: "Type hints and the docstring become the tool definition the model sees. The same model checks every argument before your code runs.",
    symbols: "function_to_tool · ToolRegistry.register",
    graphic: <SchemaCompiler />,
  },
  {
    title: "Each tool sets its own rules",
    text: "Calls run in parallel unless a tool asks to run alone, in order, from cache, or with approval. max_calls caps how often it runs.",
    symbols: "execute_tool_calls · RunState",
    graphic: <Scheduler />,
  },
  {
    title: "Slow requests and slow tools fail separately",
    text: "The request timeout and the 429 retries cover the model. Tools run on their own, shorter clock. The bars are to scale.",
    symbols: "call_with_backoff · Settings",
    graphic: <TimeoutTimeline />,
  },
  {
    title: "Replay yesterday's conversation",
    text: "Record once, then run your current tools against the saved replies without calling the model. Latch lists what changed.",
    symbols: "record_conversation · replay",
    graphic: <TracePipeline />,
  },
];

const shell = "mx-auto max-w-[1240px] px-5 md:px-10";
const rise = (d: number) => ({ "--d": d }) as CSSProperties;

function Section({ id, index, title, note, children }: {
  id: string;
  index: string;
  title: ReactNode;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative py-14 lg:py-20">
      <Reveal section className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
        <span aria-hidden="true" className="section-rule absolute inset-x-0 top-0 h-px bg-ink" />
        <p className="label flex items-center gap-2.5 self-start text-muted lg:col-span-4"><Mark size={14} />{index}</p>
        <div className="lg:col-span-8">
          <h2 id={`${id}-title`} className="font-serif text-[2.5rem] leading-[1.02] tracking-[-0.025em] text-balance lg:text-[3.25rem]">{title}</h2>
          <p className="mt-4 max-w-[62ch] text-pretty text-muted">{note}</p>
        </div>
        <div className="min-w-0 lg:col-span-12">{children}</div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Snowfall />
      <header className="sticky top-0 z-40 border-b border-ink bg-paper">
        <div className={`${shell} flex min-h-14 items-center justify-between gap-2 sm:gap-4`}>
          <p className="flex items-center gap-3">
            <Mark />
            <span className="font-mono text-sm font-medium tracking-[0.08em]">LATCH</span>
            <span className="font-mono text-xs text-muted max-[374px]:hidden">v0.1<span className="max-sm:hidden"> · open source</span></span>
          </p>
          <nav aria-label="Sections" className="max-lg:hidden">
            <ul className="flex gap-2">
              {NAV.map(([href, name]) => (
                <li key={href}>
                  <a href={href} className="label flex min-h-11 items-center px-3 text-ink decoration-signal decoration-2 underline-offset-8 hover:underline">{name}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <a href={REPO} className="label link flex min-h-11 items-center sm:mr-2">GitHub<Arrow to="out" /></a>
            <SnowToggle />
            <ThemeToggle />
          </div>
        </div>
        <span aria-hidden="true" className="scroll-ruler absolute inset-x-0 -bottom-px h-0.5 bg-signal" />
      </header>

      <main className={shell}>
        <section aria-labelledby="hero-title" className="pt-10">
          <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <h1 id="hero-title" className="rise font-serif text-[2.75rem] leading-[1.02] tracking-[-0.025em] text-balance sm:text-6xl lg:text-[4.25rem]">
                Run typed Python tools from an LLM, without <em>silent</em> failures.
              </h1>
              <p style={rise(1)} className="rise mt-6 max-w-[62ch] text-pretty">
                Latch turns your typed Python functions into tools a model can call, and runs them in parallel, alone, or
                only after you approve. Model requests have timeouts and jittered 429 retries, tool errors go back to the
                model, and recorded conversations replay offline, with no extra SDKs to install.
              </p>
              <div style={rise(2)} className="rise mt-8 flex flex-wrap gap-3">
                <a href="#start" className="inline-flex min-h-12 items-center bg-ink px-6 font-medium text-paper hover:bg-muted">
                  Start in Terminal<Arrow to="down" />
                </a>
                <a href={REPO} className="inline-flex min-h-12 items-center border border-ink px-6 font-medium hover:bg-wash">
                  View Source on GitHub<Arrow to="out" />
                </a>
              </div>
              <div style={rise(3)} className="rise mt-8 max-w-xl">
                <div className="plate flex items-center justify-between border border-edge">
                  <pre tabIndex={0} aria-label="Clone command" className="min-w-0 overflow-x-auto py-3 pl-4 font-mono text-[13px]"><span aria-hidden="true" className="text-code-dim select-none">$ </span><code>{CLONE}</code></pre>
                  <CopyButton text={CLONE} what="clone command" className="text-plate-ink hover:bg-edge" />
                </div>
                <p className="mt-3 font-mono text-xs leading-5 text-muted">PyPI “latch” belongs to LatchBio. Clone from GitHub.</p>
                <p className="font-mono text-xs leading-5">Free · Open source · Non-commercial project · MIT license</p>
              </div>
            </div>
            <div style={rise(2)} className="rise min-w-0 lg:col-span-5 lg:-mt-2">
              <StateSchematic />
            </div>
          </div>
          <dl className="mt-10 grid border-t border-ink sm:grid-cols-5 lg:mt-7">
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
          id="start"
          index="02 / Get started"
          title={<>From clone to <em>first call</em>, in your terminal.</>}
          note="Pick your shell and every command below changes to match. The first five steps need no API key, and COPY takes only the commands."
        >
          <TerminalGuide />
        </Section>

        <Section
          id="how"
          index="03 / How it works"
          title={<>Four parts <em>between</em> the model and your code.</>}
          note="Each drawing shows one part of Latch. The scheduler is a simulation you can run."
        >
          <div className="grid border-b border-ink lg:grid-cols-2">
            {PLATES.map(({ title, text, symbols, graphic }) => (
              <Reveal key={title} className="border-t border-ink py-10 lg:odd:border-r lg:odd:pr-10 lg:even:pl-10">
                <h3 className="font-serif text-2xl leading-[1.15] tracking-[-0.02em]">{title}</h3>
                <p className="mt-2 max-w-[62ch] text-[15px] lg:min-h-[4.8em]">{text}</p>
                <p className="mt-3 mb-7 font-mono text-xs text-muted">{symbols}</p>
                {graphic}
              </Reveal>
            ))}
          </div>
        </Section>

        <Section
          id="code"
          index="04 / Code"
          title={<>Typed functions in. <em>Checked</em> calls out.</>}
          note={<>Groq&apos;s is the only model SDK Latch installs. The OpenAI example uses <span className="whitespace-nowrap">gpt-5.6-terra</span>, which has not been run live.</>}
        >
          <CodeTabs />
        </Section>

        <Section
          id="trace"
          index="05 / Trace & drift"
          title={<>Record once. See what <em>drifted</em>.</>}
          note="Step through a conversation, then change what a tool returns and watch the replay catch it."
        >
          <TraceDemo />
        </Section>

        <Section
          id="status"
          index="06 / Status"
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

          <h3 className="mt-16 mb-5 font-serif text-2xl tracking-[-0.02em]">What broke, and what fixed it</h3>
          <FaultTable />

          <h3 className="mt-16 font-serif text-2xl tracking-[-0.02em]">Architecture decisions</h3>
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
        </Section>
      </main>

      <footer className="border-t border-ink bg-wash">
        <div className={`${shell} grid gap-x-8 gap-y-8 py-12 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3"><Mark /><span className="font-mono text-sm font-medium tracking-[0.08em]">LATCH</span></p>
            <p className="mt-4 max-w-[62ch] text-[15px]">
              A free, open-source, non-commercial project under the <a href={LICENSE} className="link">MIT license</a>. Built by
              Krrish Tripathi. Paused at v0.1 (main @ 2c2e5c1).
            </p>
            <p className="mt-2 text-[15px] text-muted">PyPI “latch” belongs to LatchBio.</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 self-start text-[15px] lg:col-span-5">
            <li><a href="#start" className="link inline-flex min-h-11 items-center">Clone Repo</a></li>
            <li><a href={REPO} className="link inline-flex min-h-11 items-center">GitHub<Arrow to="out" /></a></li>
            <li><a href={`${REPO}/issues/new`} className="link inline-flex min-h-11 items-center">Open an Issue<Arrow to="out" /></a></li>
            <li><a href={X_URL} className="link inline-flex min-h-11 items-center">X / @KrrishTripathi2<Arrow to="out" /></a></li>
          </ul>
        </div>
      </footer>
    </>
  );
}
