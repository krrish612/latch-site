// Python copied from the Latch README at 2c2e5c1. Only the OpenAI lines are adapted from its text.

export const INSTALL = `git clone https://github.com/krrish612/Latch.git
cd Latch
pip install -e ".[dev]"`;

const TOOL = `from toolcall import Settings, run_conversation
from toolcall.client import make_client
from toolcall.tools import default_registry

registry = default_registry()
settings = Settings.from_env()

@registry.register(concurrency="exclusive", requires_approval=True)
def delete_note(note_id: int) -> str:
    """Delete a note.

    Args:
        note_id: The note to delete.
    """
    return f"deleted {note_id}"

def ask(name: str, args: dict) -> bool:
    return input(f"Run {name} with {args}? [y/N] ").strip().lower() == "y"

result = run_conversation(
    "Delete note 7.",
    client=make_client(settings), registry=registry, settings=settings,
    approval_handler=ask,
)`;

const LOOP = `from toolcall import Settings, run_conversation
from toolcall.client import make_client
from toolcall.tools import default_registry

registry = default_registry()

@registry.register(timeout_s=2)
def word_count(text: str) -> int:
    """Count the words in a text.

    Args:
        text: The text to count.
    """
    return len(text.split())

settings = Settings.from_env()
result = run_conversation(
    "What's the weather in Paris and Tokyo?",
    client=make_client(settings), registry=registry, settings=settings,
)
print(result.status, result.text)`;

const ADAPTERS = `import anthropic
import openai
from toolcall import Settings, run_conversation
from toolcall.providers import AnthropicAdapter, OpenAIAdapter
from toolcall.tools import default_registry

registry = default_registry()

result = run_conversation(
    "What's the weather in Paris?",
    client=AnthropicAdapter(anthropic.Anthropic(max_retries=0)), registry=registry,
    settings=Settings(model="claude-opus-5-6", max_completion_tokens=4096),
)

# GPT-5.4 to 5.6 need reasoning_effort="none" to call tools.
result = run_conversation(
    "What's the weather in Paris?",
    client=OpenAIAdapter(openai.OpenAI(max_retries=0), reasoning_effort="none"),
    registry=registry,
    settings=Settings(model="gpt-5.6-terra", max_completion_tokens=4096),
)`;

export const TABS = [
  {
    label: "Tool and policy",
    note: "This tool runs alone and only after ask() returns True. Without a handler, it never runs.",
    code: TOOL,
  },
  {
    label: "Conversation loop",
    note: "result.status is ok, max_turns, truncated or api_error.",
    code: LOOP,
  },
  {
    label: "OpenAI and Anthropic",
    note: "Install the provider's SDK yourself. These adapters have not completed a live call yet.",
    code: ADAPTERS,
  },
];
