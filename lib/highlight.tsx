import type { ReactNode } from "react";

// shortcut: covers only the Python and shell on this page; use a real tokenizer if that grows.
const PYTHON =
  /("""[\s\S]*?"""|f?"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(#.*)|\b(from|import|def|return|for|in|str|int|bool|dict|True)\b|\b(\d+(?:\.\d+)?)\b|([()[\]{}:,.=@>-]+)/g;
const COMMAND = /("(?:[^"\\\n]|\\.)*")|(#.*)|^(\S+)|(?<=\s)(-{1,2}[A-Za-z][\w-]*)|(&&|\|)/g;
// Groups: an error field, a key, a string, a literal, punctuation.
const JSON_TOKENS =
  /("is_error": true)|("(?:[^"\\]|\\.)*")(?=:)|("(?:[^"\\]|\\.)*")|(-?\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b)|([()[\]{}:,]+)/g;
const JSON_COLORS = ["font-medium text-code-string", "text-code-keyword", "text-plate-ink", "text-code-number", "text-code-dim"];
const COLORS = ["text-code-string", "text-code-dim", "text-code-keyword", "text-code-number", "text-code-dim"];

/** Inside a JSON string: the redacted key, and the error object the model reads. */
const marks = (text: string) =>
  text.split(/(\[REDACTED\]|\{\\"error\\")/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part === "[REDACTED]") return <mark key={i} className="bg-code-number px-1 text-plate-mark">{part}</mark>;
    return <span key={i} className="font-medium text-code-string">{part}</span>;
  });

function paint(code: string, tokens: RegExp, colors = COLORS): ReactNode[] {
  const out: ReactNode[] = [];
  let end = 0;
  for (const match of code.matchAll(tokens)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    out.push(code.slice(end, match.index));
    out.push(<span key={match.index} className={colors[kind]}>{colors === JSON_COLORS && kind === 2 ? marks(match[0]) : match[0]}</span>);
    end = match.index + match[0].length;
  }
  out.push(code.slice(end));
  return out;
}

export const python = (code: string) => paint(code, PYTHON);
export const json = (value: unknown) => paint(JSON.stringify(value, null, 2), JSON_TOKENS, JSON_COLORS);
export const command = (line: string) => paint(line, COMMAND);
