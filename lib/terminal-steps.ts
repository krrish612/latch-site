import { TABS } from "./snippets";

// The offline commands were run against Latch at 2c2e5c1 in PowerShell, Git Bash and CMD. The live ones were run only as far as the missing-key error.
export const SHELLS = [
  { id: "ps", tab: "PowerShell", os: "Windows", session: "pwsh", prompt: "PS>" },
  { id: "sh", tab: "bash / zsh", os: "macOS, Linux", session: "bash", prompt: "$" },
  { id: "cmd", tab: "CMD", os: "Windows", session: "cmd", prompt: ">" },
] as const;

export type Shell = (typeof SHELLS)[number]["id"];
type PerShell = string | Record<Shell, string>;

export type Block = {
  about: string;
  /** Commands, one per line. This is all that COPY copies. */
  run?: PerShell;
  /** A Python file to create. PowerShell and bash write it; CMD opens Notepad. */
  file?: { name: string; body: string };
  out?: PerShell;
  /** Needs a key and uses quota, or changes a system setting. */
  tag?: "Uses Groq quota" | "Optional" | "Only if blocked";
};

export type Step = { title: string; intro: string; venv: boolean; inRepo: boolean; blocks: Block[]; note?: string };

export const pick = (value: PerShell, shell: Shell) => (typeof value === "string" ? value : value[shell]);

export function writeFile({ name, body }: { name: string; body: string }, shell: Shell) {
  if (shell === "ps") return `@'\n${body}\n'@ | Set-Content -Encoding ascii ${name}`;
  if (shell === "sh") return `cat > ${name} <<'EOF'\n${body}\nEOF`;
  return `notepad ${name}`;
}

const FIRST_CALL = `from toolcall import execute_tool_calls
from toolcall.tools import default_registry


def call(id, city):
    return {"id": id, "function": {"name": "get_weather", "arguments": {"city": city}}}


for outcome in execute_tool_calls([call("1", "Paris"), call("2", "Atlantis")], default_registry()):
    print(outcome.is_error, outcome.content)`;

const TRACE_DEMO = `from tests.fakes import FakeClient, text_response, tool_call, tool_calls_response
from toolcall.tools import default_registry
from toolcall.trace import load_trace, record_conversation, replay, save_trace

client = FakeClient(  # a scripted model: no key, no network
    tool_calls_response(tool_call("call_1", "get_weather", {"city": "Paris"})),
    text_response("Paris is 18 degrees and cloudy."),
)
client.api_key = "demo-key-1234"  # recording removes the client's key

result, trace = record_conversation(
    "Weather in Paris? My key is demo-key-1234.", client=client, registry=default_registry()
)
save_trace(trace, "trace.json")
print(result.status, trace.messages[-1]["content"])

report = replay(load_trace("trace.json"), default_registry())
print("match:", report.ok, "drift:", report.drift)`;

export const STEPS: Step[] = [
  {
    title: "Check prerequisites",
    intro: "You need Python 3.11 or newer, pip and Git. You don't need an API key until step 6.",
    venv: false,
    inRepo: false,
    blocks: [
      {
        about: "Print the versions.",
        run: {
          ps: "python --version\npython -m pip --version\ngit --version",
          sh: "python3 --version\npython3 -m pip --version\ngit --version",
          cmd: "python --version\npython -m pip --version\ngit --version",
        },
        out: "Python 3.13.5\npip 25.1.1 from …\ngit version 2.52.0",
      },
      {
        about: "If python isn't found, or is older than 3.11, list what is installed.",
        run: { ps: "py --list", sh: "ls /usr/bin/python3* /usr/local/bin/python3* /opt/homebrew/bin/python3* 2>/dev/null", cmd: "py --list" },
        tag: "Optional",
      },
    ],
    note: "To use a specific version in step 3, run py -3.13 on Windows or python3.13 on macOS and Linux in place of python.",
  },
  {
    title: "Clone the repo",
    intro: "Latch installs from GitHub. It is not on PyPI.",
    venv: false,
    inRepo: false,
    blocks: [
      {
        about: "Clone it and enter the folder. Every later step runs from here.",
        run: "git clone https://github.com/krrish612/Latch.git\ncd Latch",
        out: "Cloning into 'Latch'...",
      },
    ],
    note: "The PyPI package named latch is LatchBio's SDK, a different project. Installing it will not give you this one.",
  },
  {
    title: "Create a virtual environment",
    intro: "This keeps Latch's packages apart from the rest of your system.",
    venv: false,
    inRepo: true,
    blocks: [
      {
        about: "Create it, then activate it.",
        run: {
          ps: "python -m venv .venv\n.venv\\Scripts\\Activate.ps1",
          sh: "python3 -m venv .venv\nsource .venv/bin/activate",
          cmd: "python -m venv .venv\n.venv\\Scripts\\activate.bat",
        },
      },
      {
        about: "Your prompt now starts with (.venv). To be sure, print the active environment. The path should end in .venv.",
        run: 'python -c "import sys; print(sys.prefix)"',
        out: { ps: "…\\Latch\\.venv", sh: "…/Latch/.venv", cmd: "…\\Latch\\.venv" },
      },
    ],
    note: "Activate it again whenever you open a new terminal.",
  },
  {
    title: "Install Latch",
    intro: "An editable install: changes you make to the code take effect without reinstalling.",
    venv: true,
    inRepo: true,
    blocks: [
      {
        about: "Install Latch and pytest. This also installs groq, pydantic and python-dotenv.",
        run: 'python -m pip install -e ".[dev]"',
        out: "Successfully installed … latch-toolcall-0.1.0 …",
      },
      { about: "Only if you will call OpenAI models.", run: "python -m pip install openai", tag: "Optional" },
      { about: "Only if you will call Anthropic models.", run: "python -m pip install anthropic", tag: "Optional" },
    ],
    note: "Groq's is the only provider SDK that Latch installs. You add the others yourself.",
  },
  {
    title: "Run the offline tests",
    intro: "No API key needed. tests/conftest.py blocks network connections while the tests run.",
    venv: true,
    inRepo: true,
    blocks: [
      { about: "Run all the tests.", run: "python -m pytest", out: "280 passed" },
      {
        about: "Run one file, or only the tests whose names match a word.",
        run: "python -m pytest tests/unit/test_trace.py\npython -m pytest -k timeout",
      },
      {
        about: "Run the same lint and type checks as CI. They are not part of the dev extra.",
        run: "python -m pip install ruff==0.17.8 pyright==1.1.414\nruff check .\npyright toolcall tests",
        out: "All checks passed!\n0 errors, 0 warnings, 0 informations",
        tag: "Optional",
      },
    ],
  },
  {
    title: "Add an API key",
    intro: "Only live calls need one. Skip this step to stay offline.",
    venv: true,
    inRepo: true,
    blocks: [
      {
        about: "Copy the example file.",
        run: { ps: "Copy-Item .env.example .env", sh: "cp .env.example .env", cmd: "copy .env.example .env" },
      },
      {
        about: "Open it and paste your Groq key after GROQ_API_KEY=. GROQ_MODEL is optional and changes the default model.",
        run: { ps: "notepad .env", sh: "nano .env", cmd: "notepad .env" },
      },
      { about: "Check that Git ignores the file. It should print the name back.", run: "git check-ignore .env", out: ".env" },
    ],
    note: "Never commit .env. For OpenAI or Anthropic, add OPENAI_API_KEY or ANTHROPIC_API_KEY to the same file, and call Settings.from_env() before you create their client. Neither adapter has completed a live call yet.",
  },
  {
    title: "Run your first tool call",
    intro: "Start offline, then let a real model choose the tools.",
    venv: true,
    inRepo: true,
    blocks: [
      { about: "Create first_call.py. It runs two calls through Latch without a model.", file: { name: "first_call.py", body: FIRST_CALL } },
      {
        about: "Run it. Atlantis fails on purpose: the error comes back as a result, not a crash.",
        run: "python first_call.py",
        out: 'False {"city": "Paris", "temperature": 18.0, "unit": "celsius", "condition": "cloudy"}\nTrue {"error": "No weather data for \'Atlantis\'. Known cities: …"}',
      },
      { about: "Create quickstart.py, the example from Latch's README. The weather is sample data.", file: { name: "quickstart.py", body: TABS[1].code } },
      { about: "Run it with your key from step 6. On success it prints ok and the model's answer.", run: "python quickstart.py", tag: "Uses Groq quota" },
      {
        about: "Send all 20 end-to-end prompts to Groq. Expect waits: the messages saved from an earlier run name a limit of 7,000 input tokens per minute.",
        run: {
          ps: '$env:RUN_E2E = "1"\npython -m tests.e2e.run_e2e\nRemove-Item Env:RUN_E2E',
          sh: "RUN_E2E=1 python -m tests.e2e.run_e2e",
          cmd: 'set "RUN_E2E=1"\npython -m tests.e2e.run_e2e\nset "RUN_E2E="',
        },
        tag: "Uses Groq quota",
      },
    ],
  },
  {
    title: "Record and replay a trace",
    intro: "Save a conversation as JSON, then run your current tools against it. This demo uses a scripted model, so it needs no key.",
    venv: true,
    inRepo: true,
    blocks: [
      { about: "Create trace_demo.py.", file: { name: "trace_demo.py", body: TRACE_DEMO } },
      {
        about: "Run it. The demo key is removed from the saved trace.",
        run: "python trace_demo.py",
        out: "ok Weather in Paris? My key is [REDACTED].\nmatch: True drift: []",
      },
      {
        about: "Replay the saved file again whenever you change a tool.",
        run: "python -c \"from toolcall.trace import load_trace, replay; from toolcall.tools import default_registry; print(replay(load_trace('trace.json'), default_registry()).ok)\"",
        out: "True",
      },
    ],
    note: "Replay runs your tools for real, except those that need approval. List any with side effects in skip_tools. Only the API key is removed from a trace; the rest of the conversation stays in plain text, so keep trace.json out of Git.",
  },
];

export const TROUBLES: { problem: string; answer: string; run?: PerShell }[] = [
  {
    problem: "python is not recognized, or is the wrong version",
    answer: "Install Python 3.11 or newer from python.org or your package manager, and open a new terminal. On Windows the py launcher can pick a version. If python opens the Microsoft Store, turn off its alias under App execution aliases in Settings.",
    run: { ps: "py -3 --version", sh: "python3 --version", cmd: "py -3 --version" },
  },
  {
    problem: "PowerShell says running scripts is disabled on this system",
    answer: "Allow local scripts for your user, then activate again. If you can't change the policy, skip activation and call .venv\\Scripts\\python.exe in place of python.",
    run: {
      ps: "Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\n.venv\\Scripts\\Activate.ps1",
      sh: "source .venv/bin/activate",
      cmd: ".venv\\Scripts\\activate.bat",
    },
  },
  {
    problem: "I installed the latch package from PyPI",
    answer: "That is LatchBio's SDK. Remove it, then install this project from its folder.",
    run: 'python -m pip uninstall -y latch\npython -m pip install -e ".[dev]"',
  },
  {
    problem: "ModuleNotFoundError: No module named 'groq' or 'toolcall'",
    answer: "The virtual environment isn't active, or step 4 hasn't run in it. Activate it, then install.",
    run: 'python -m pip install -e ".[dev]"',
  },
  {
    problem: "ModuleNotFoundError: No module named 'openai' or 'anthropic'",
    answer: "Latch doesn't install these. Add the one you use.",
    run: "python -m pip install openai\npython -m pip install anthropic",
  },
  {
    problem: "429 errors, or long waits on Groq",
    answer: "Latch retries a 429 up to 5 times and respects the wait Groq asks for, up to 60 seconds. In Run 4 there were 32 rate-limit retries; the 2 saved messages name the 7,000 input TPM limit. Use shorter prompts or fewer tools, or wait a minute.",
  },
  {
    problem: "result.status is truncated",
    answer: "The answer hit the output limit, which is 512 tokens by default. Models that think before they answer can use that up. Raise it with Settings(max_completion_tokens=4096) if your Groq tier allows it.",
  },
  {
    problem: "GPT-5.4 to 5.6 reject tool calls",
    answer: "Chat Completions supports tools on these models only with reasoning turned off. Create the adapter as OpenAIAdapter(client, reasoning_effort=\"none\").",
  },
  {
    problem: "GPT-6 Astra or GPT-6.1 Sol does not work",
    answer: "Latch doesn't support them. They call tools only through OpenAI's Responses API, and Latch uses Chat Completions.",
  },
];
