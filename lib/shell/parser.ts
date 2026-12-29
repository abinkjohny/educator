import type {
  ParsedCommand,
  ParsedPipeline,
  ParsedRedirect,
} from "@/lib/shell/types";
import { hasControlOrNull } from "@/lib/shell/vfs";

export const PARSER_LIMITS = {
  MAX_INPUT_LEN: 512,
  MAX_PIPELINE_STAGES: 6,
  MAX_TOKENS: 64,
} as const;

type Token =
  | { readonly kind: "word"; readonly value: string }
  | { readonly kind: "pipe" }
  | { readonly kind: "redirect"; readonly mode: "overwrite" | "append" };

export type ParseResult =
  | { readonly ok: true; readonly pipeline: ParsedPipeline }
  | { readonly ok: false; readonly blocked: boolean; readonly error: string };

/**
 * Restricted shell tokenizer & AST parser.
 * Supports: single/double quotes, backslash escapes for spaces/quotes, `|`, `>`, `>>`.
 * Explicitly rejects injection/chaining/expansion constructs (`;`, `&&`, `||`, `&`,
 * backticks, `$(...)`, `$VAR`, `<`, `<<`), control chars, and oversized inputs.
 */
export function parseShellCommand(raw: string): ParseResult {
  if (raw.length > PARSER_LIMITS.MAX_INPUT_LEN) {
    return {
      ok: false,
      blocked: true,
      error: `Command rejected: exceeds sandbox limit of ${PARSER_LIMITS.MAX_INPUT_LEN} characters.`,
    };
  }
  if (hasControlOrNull(raw)) {
    return {
      ok: false,
      blocked: true,
      error: "Blocked unsafe input: null bytes and control characters are not allowed.",
    };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, blocked: false, error: "" };
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i];
    if (ch === " " || ch === "\t") {
      i += 1;
      continue;
    }

    if (ch === ";") {
      return {
        ok: false,
        blocked: true,
        error: "Blocked operator ';': command chaining is disabled in this learning sandbox.",
      };
    }
    if (ch === "&") {
      return {
        ok: false,
        blocked: true,
        error: "Blocked operator '&' / '&&': backgrounding and chaining are disabled in this sandbox.",
      };
    }
    if (ch === "`") {
      return {
        ok: false,
        blocked: true,
        error: "Blocked backtick substitution: nested command execution is disabled.",
      };
    }
    if (ch === "$") {
      return {
        ok: false,
        blocked: true,
        error: "Blocked '$' expansion: command substitution $(...) and environment variables are disabled.",
      };
    }
    if (ch === "<") {
      return {
        ok: false,
        blocked: true,
        error: "Unsupported operator '<' / '<<': input redirection and heredocs are disabled in this sandbox.",
      };
    }

    if (ch === "|") {
      if (trimmed[i + 1] === "|") {
        return {
          ok: false,
          blocked: true,
          error: "Blocked operator '||': logical command chaining is disabled in this sandbox.",
        };
      }
      tokens.push({ kind: "pipe" });
      i += 1;
      continue;
    }

    if (ch === ">") {
      if (trimmed[i + 1] === ">") {
        tokens.push({ kind: "redirect", mode: "append" });
        i += 2;
      } else {
        tokens.push({ kind: "redirect", mode: "overwrite" });
        i += 1;
      }
      continue;
    }

    // Parse word (possibly containing quoted segments)
    let word = "";
    while (i < trimmed.length) {
      const c = trimmed[i];
      if (c === " " || c === "\t" || c === "|" || c === ">" || c === "<" || c === ";" || c === "&") {
        break;
      }
      if (c === "`" || c === "$") {
        return {
          ok: false,
          blocked: true,
          error: "Blocked substitution/expansion character inside command token.",
        };
      }
      if (c === "'") {
        i += 1;
        let closed = false;
        while (i < trimmed.length) {
          if (trimmed[i] === "'") {
            closed = true;
            i += 1;
            break;
          }
          word += trimmed[i];
          i += 1;
        }
        if (!closed) {
          return {
            ok: false,
            blocked: false,
            error: "Syntax error: unclosed single quote.",
          };
        }
        continue;
      }
      if (c === '"') {
        i += 1;
        let closed = false;
        while (i < trimmed.length) {
          const qc = trimmed[i];
          if (qc === '"') {
            closed = true;
            i += 1;
            break;
          }
          if (qc === "`" || qc === "$") {
            return {
              ok: false,
              blocked: true,
              error: "Blocked command/variable expansion inside double quotes.",
            };
          }
          if (qc === "\\" && i + 1 < trimmed.length) {
            word += trimmed[i + 1];
            i += 2;
            continue;
          }
          word += qc;
          i += 1;
        }
        if (!closed) {
          return {
            ok: false,
            blocked: false,
            error: "Syntax error: unclosed double quote.",
          };
        }
        continue;
      }
      if (c === "\\" && i + 1 < trimmed.length) {
        word += trimmed[i + 1];
        i += 2;
        continue;
      }
      word += c;
      i += 1;
    }

    tokens.push({ kind: "word", value: word });
    if (tokens.length > PARSER_LIMITS.MAX_TOKENS) {
      return {
        ok: false,
        blocked: true,
        error: `Command rejected: exceeds sandbox limit of ${PARSER_LIMITS.MAX_TOKENS} tokens.`,
      };
    }
  }

  // Split tokens into pipeline stages and optional trailing redirection.
  const stages: ParsedCommand[] = [];
  let currentWords: string[] = [];
  let redirect: ParsedRedirect | null = null;

  for (let t = 0; t < tokens.length; t += 1) {
    const tok = tokens[t];
    if (tok.kind === "pipe") {
      if (currentWords.length === 0) {
        return { ok: false, blocked: false, error: "Syntax error: empty command before or after '|'." };
      }
      if (redirect) {
        return {
          ok: false,
          blocked: false,
          error: "Syntax error: redirection ('>' / '>>') must appear at the end of the pipeline.",
        };
      }
      stages.push({ name: currentWords[0], args: currentWords.slice(1) });
      currentWords = [];
      if (stages.length >= PARSER_LIMITS.MAX_PIPELINE_STAGES) {
        return {
          ok: false,
          blocked: true,
          error: `Pipeline rejected: exceeds sandbox limit of ${PARSER_LIMITS.MAX_PIPELINE_STAGES} stages.`,
        };
      }
      continue;
    }
    if (tok.kind === "redirect") {
      if (redirect) {
        return {
          ok: false,
          blocked: false,
          error: "Syntax error: only one output redirection ('>' or '>>') is supported per command.",
        };
      }
      const next = tokens[t + 1];
      if (!next || next.kind !== "word") {
        return {
          ok: false,
          blocked: false,
          error: `Syntax error: missing target filename after '${tok.mode === "append" ? ">>" : ">"}'.`,
        };
      }
      redirect = { mode: tok.mode, target: next.value };
      t += 1;
      continue;
    }
    currentWords.push(tok.value);
  }

  if (currentWords.length === 0) {
    return { ok: false, blocked: false, error: "Syntax error: expected command name." };
  }
  stages.push({ name: currentWords[0], args: currentWords.slice(1) });

  return { ok: true, pipeline: { stages, redirect } };
}
