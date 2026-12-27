import { CodeTabs } from "@/components/code-tabs";
import { CopyButton } from "@/components/copy-button";
import { TraceDemo } from "@/components/trace-demo";
import { ADRS, CI_RUN, FIXES, HEADLINE, PROVIDERS, REPO, TRUST, X_URL } from "@/lib/content";
import { INSTALL } from "@/lib/snippets";

const link = "underline decoration-line underline-offset-4 hover:decoration-accent";

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-16 sm:py-24">
      <h2 id={id} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      <p className="mt-4 mb-10 max-w-[65ch] text-lg text-pretty text-muted">{intro}</p>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <span className="font-mono text-lg text-accent">Latch</span>
        <a href={REPO} className={link}>GitHub</a>
      </header>

      <main>
        <section className="grid gap-12 pt-12 pb-16 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">{HEADLINE}</h1>
            <p className="mt-6 max-w-[58ch] text-lg text-pretty text-muted">
              Latch turns typed Python functions into tools a model can call. Calls run in parallel unless a tool must run
              alone. Requests time out, rate limits are retried with jitter, risky tools wait for approval, and recorded
              conversations replay offline. Built on the Groq SDK, with no extra SDK dependencies for other providers.
            </p>
            <a
              href={REPO}
              className="mt-8 inline-flex min-h-12 items-center rounded bg-accent px-6 font-medium text-ground hover:bg-ink"
            >
              View on GitHub
            </a>
          </div>
          <div className="min-w-0">
            <div className="rounded-lg border border-line bg-panel">
              <div className="flex items-center justify-between border-b border-line p-2 pl-4">
                <span className="text-sm text-muted">Install from source, Python 3.11+</span>
                <CopyButton text={INSTALL} />
              </div>
              <pre tabIndex={0} aria-label="Install commands" className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
                <code>{INSTALL}</code>
              </pre>
            </div>
            <p className="mt-3 text-sm text-muted">
              Latch is not on PyPI. The package named “latch” there belongs to LatchBio.
            </p>
          </div>
        </section>

        <ul className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line py-5 font-mono text-[13px] text-muted">
          {TRUST.map((item) => <li key={item}>{item}</li>)}
        </ul>

        <Section id="quickstart" title="Write a function. Latch handles the call." intro="Type hints and the docstring become the tool schema, and the same model validates the arguments. The first two examples need a GROQ_API_KEY in .env.">
          <CodeTabs />
        </Section>

        <Section id="trace" title="Step through a trace, then replay it" intro="A trace saves what the model sent and what your tools returned. Replay runs your current tools against it without calling the model.">
          <p className="mb-6 border border-line px-4 py-3 text-sm text-muted">
            Illustrative offline trace matching <code className="font-mono text-ink">toolcall/trace.py</code> schema — live
            trace recording not yet run
          </p>
          <TraceDemo />
        </Section>

        <Section id="fixes" title="What broke and got fixed" intro="Live runs and a review against the real SDKs found these. Each one is now covered by a test.">
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
            {FIXES.map((fix) => (
              <li key={fix.title} className="flex flex-col bg-ground p-5 sm:p-6">
                <h3 className="text-lg font-medium text-balance">{fix.title}</h3>
                <p className="mt-3 text-muted">{fix.before}</p>
                <p className="mt-3 mb-4">{fix.after}</p>
                <a href={`${REPO}/pull/${fix.pr}`} className={`${link} mt-auto self-start text-sm`}>PR #{fix.pr}</a>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="verification" title="What has and has not been verified" intro="Only Groq has answered live. The OpenAI and Anthropic adapters have not completed a real tool call.">
          <table className="w-full border-y border-line text-left text-[15px] leading-6">
            <thead className="hidden md:table-header-group">
              <tr className="border-b border-line text-sm text-muted">
                {["Provider", "Live", "Offline", "Caveats"].map((h) => (
                  <th key={h} scope="col" className="py-3 pr-6 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PROVIDERS.map((p) => (
                <tr key={p.name} className="block py-6 align-top md:table-row md:py-0">
                  <th scope="row" className="block pr-6 font-normal md:table-cell md:w-44 md:py-6">
                    <span className="block text-lg font-medium">{p.name}</span>
                    <span className="block font-mono text-[13px] text-muted">{p.sdk}</span>
                    <span className="mt-1 block text-sm text-accent">{p.status}</span>
                  </th>
                  {([["Live", p.live], ["Offline", p.offline], ["Caveats", p.caveats]] as const).map(([label, value]) => (
                    <td key={label} className="mt-4 block break-words md:mt-0 md:table-cell md:py-6 md:pr-6">
                      <span className="block text-sm text-muted md:hidden">{label}</span>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section id="architecture" title="Every decision is written down" intro="Eight decision records explain what was chosen, what was rejected and why. The build log has the evidence for each step.">
          <ol className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
            {ADRS.map(([file, name]) => (
              <li key={file} className="border-b border-line">
                <a href={`${REPO}/blob/main/docs/decisions/${file}`} className="flex gap-4 py-4 hover:text-accent">
                  <span className="font-mono text-muted">{file.slice(0, 2)}</span>
                  {name}
                </a>
              </li>
            ))}
          </ol>
        </Section>
      </main>

      <footer className="flex flex-col gap-6 border-t border-line py-10 text-muted md:flex-row md:justify-between">
        <p>Paused at v0.1 (main @ 2c2e5c1). Built by Krish Tripathi.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          <li><a className={link} href={`${REPO}/blob/main/docs/BUILD_LOG.md`}>Build log</a></li>
          <li><a className={link} href={CI_RUN}>CI run 52101637096</a></li>
          <li><a className={link} href={REPO}>GitHub</a></li>
          <li><a className={link} href={X_URL}>X @KrrishTripathi2</a></li>
        </ul>
      </footer>
    </div>
  );
}
