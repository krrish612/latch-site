export const REPO = "https://github.com/krrish612/Latch";
export const X_URL = "https://x.com/KrrishTripathi2";
export const CI_RUN = `${REPO}/actions/runs/52101637096`;
export const LICENSE = `${REPO}/blob/main/LICENSE`;
export const BUILD_LOG = `${REPO}/blob/main/docs/BUILD_LOG.md`;
export const HEADLINE = "Run typed Python tools from an LLM, without silent failures.";

export const SPECS = [
  ["Tests", "280 offline · net blocked"],
  ["CI", "main · 52101637096"],
  ["Lint", "ruff 0.17.8"],
  ["Types", "pyright 1.1.414"],
  ["SDK deps", "0 added by adapters"],
];

export const FAULTS = [
  {
    pr: 5,
    failure: "Groq answered 429 “Request too large”",
    fix: "The default max_completion_tokens went from 1024 to 512.",
    proof: "Run 4: no size 429s. 32 rate-limit retries; the 2 saved messages name the 7,000 input TPM limit.",
  },
  {
    pr: 11,
    failure: "A cut-off OpenAI tool call ran on default arguments",
    fix: "Latch does not run a call that was cut off. It returns truncated.",
    proof: "Test written first; mocked openai 2.37.0.",
  },
  {
    pr: 11,
    failure: "The adapters ignored request_timeout_s\u00a0(60s)",
    fix: "Every provider call carries its own timeout, which overrides the client's.",
    proof: "Offline on groq 0.37.1, 12.5s overrode a client set to 180s.",
  },
  {
    pr: 11,
    failure: "OpenAI refusals came back as ok, with no text",
    fix: "A refusal is now api_error, and its text is kept in the error.",
    proof: "Test written first; mocked openai 2.37.0.",
  },
  {
    pr: 11,
    failure: "Anthropic never received developer messages",
    fix: "They are joined into the top-level system prompt.",
    proof: "Unit test; documented in ADR 08.",
  },
  {
    pr: 11,
    failure: "Empty tool arguments and a large max_tokens crashed the Anthropic adapter",
    fix: "Empty arguments are sent as {}. With an explicit timeout on each request, the SDK no longer raises the max_tokens error at all.",
    proof: "Mocked anthropic 2.25.0.",
  },
  {
    pr: 11,
    failure: "The tests had a gap around temperature",
    fix: "The old tests would not have caught a leak if one had occurred. None did. The tests now check that temperature is absent with and without tools.",
    proof: "Adding a leak on purpose now fails the tests.",
  },
];

export const PROVIDERS = [
  {
    name: "Groq",
    api: "qwen/qwen3.8-27b",
    sdk: "0.37.1",
    status: "Partly live",
    facts: [
      ["Live", "Runs 1 and 2 completed: 19/20 and 17/20 passed. Run 4 reached 16/20: 15 passed, error-negative-root failed with its arguments unlogged, and low memory stopped the other 4. It had no “Request too large” 429s and 32 rate-limit retries; the 2 saved messages name the 7,000 input TPM limit."],
      ["Offline", "Timeout check on a mocked transport: 60.0 by default, and 12.5 overrides a client set to 180."],
      ["Not yet run", "Live trace recording and live policy checks."],
    ],
  },
  {
    name: "OpenAI",
    api: "Chat Completions",
    sdk: "2.37.0",
    status: "Offline only",
    facts: [
      ["Live", "No call made. OPENAI_API_KEY was missing."],
      ["Offline", "Fakes and the real SDK with mocked responses. reasoning_effort and parallel_tool_calls are sent only when set."],
      ["Limits", "GPT-5.4–5.6 need reasoning_effort=\"none\" to call tools. GPT-6 Astra and GPT-6.1 Sol are Responses-only and unsupported."],
    ],
  },
  {
    name: "Anthropic",
    api: "Messages",
    sdk: "2.25.0",
    status: "Offline only",
    facts: [
      ["Live", "One request to claude-opus-5-6 was refused with HTTP 400 for low credit, and Latch returned api_error. No model has answered yet."],
      ["Offline", "Fakes and the real SDK with mocked responses. developer messages are joined into system."],
    ],
  },
];

export const ADRS = [
  ["01-schema-generation.md", "Schema generation"],
  ["02-parallel-execution.md", "Parallel execution"],
  ["03-error-handling.md", "Error handling"],
  ["04-retries-and-timeouts.md", "Retries and timeouts"],
  ["05-testing-strategy.md", "Testing strategy"],
  ["06-execution-policies.md", "Execution policies"],
  ["07-trace-and-replay.md", "Trace and replay"],
  ["08-provider-adapters.md", "Provider adapters"],
];
