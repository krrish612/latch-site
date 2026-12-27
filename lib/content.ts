export const REPO = "https://github.com/krrish612/Latch";
export const X_URL = "https://x.com/KrrishTripathi2";
export const CI_RUN = `${REPO}/actions/runs/52101637096`;
export const HEADLINE = "Python tool calling without the silent failures.";

export const TRUST = [
  "280 offline tests (network blocked)",
  "CI green on main",
  "ruff 0.17.8",
  "pyright 1.1.414",
  "8 ADRs",
];

export const FIXES = [
  {
    title: "The default output limit was too high",
    before: "Requests for 1,024 output tokens were rejected with 429 “Request too large”. Two of 20 live prompts used up every retry.",
    after: "The default is now 512, and the error did not come back in the 16 prompts that finished in run 4. That run also exposed a separate limit of 7,000 input tokens per minute.",
    pr: 5,
  },
  {
    title: "A cut-off OpenAI tool call could still run",
    before: "If the output limit hit before the arguments arrived, a tool with only default parameters ran with those defaults.",
    after: "No tool runs when the finish reason is length. The status is truncated.",
    pr: 11,
  },
  {
    title: "The 60-second timeout was really 10 minutes",
    before: "request_timeout_s had no effect on a client you built yourself, so the OpenAI and Anthropic SDK defaults applied.",
    after: "Every request carries the timeout, and it overrides the one set on the client.",
    pr: 11,
  },
  {
    title: "OpenAI refusals looked like empty answers",
    before: "A refusal came back with status ok and no text.",
    after: "It is now api_error, with the refusal text in the error.",
    pr: 11,
  },
  {
    title: "Anthropic never saw developer messages",
    before: "Messages with the developer role were dropped without a warning.",
    after: "They are joined, in order, into Anthropic's system prompt.",
    pr: 11,
  },
  {
    title: "Two Anthropic requests crashed the loop",
    before: "Empty tool arguments in a history raised JSONDecodeError. A large max_tokens raised ValueError inside the SDK.",
    after: "Empty arguments are read as {}. Sending an explicit timeout avoids the SDK error.",
    pr: 11,
  },
];

export const PROVIDERS = [
  {
    name: "Groq",
    sdk: "groq 0.37.1",
    status: "Partly verified live",
    live: "Two complete 20-prompt runs on qwen/qwen3.8-27b passed 19 and 17. Run 4, with the current 512-token limit, finished 16: 15 passed, error-negative-root failed, and low memory stopped the other 4.",
    offline: "Full test suite. With a mocked transport, the 60 s default timeout and a custom 12.5 s both override a client set to 180 s.",
    caveats: "No complete run at 512 tokens yet. Execution policies and trace recording have not been tried live. Run 4 made 32 rate-limit retries; the two messages kept named the 7,000 input tokens per minute limit.",
  },
  {
    name: "OpenAI",
    sdk: "openai 2.37.0",
    status: "Offline only",
    live: "Not run. No API key was available.",
    offline: "Fakes, plus the real SDK with mocked HTTP responses. Uses Chat Completions.",
    caveats: "GPT-5.4 to 5.6 can call tools only with reasoning_effort=\"none\". GPT-6 Astra and GPT-6.1 Sol need the Responses API and are not supported.",
  },
  {
    name: "Anthropic",
    sdk: "anthropic 2.25.0",
    status: "Offline only",
    live: "One request to claude-opus-5-6 was rejected with HTTP 400 for low credit. Latch reported it as api_error. No model has answered yet.",
    offline: "Fakes, plus the real SDK with mocked HTTP responses. Uses the Messages API.",
    caveats: "Make one adapter per conversation in a long-lived process. Only text messages are translated.",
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
