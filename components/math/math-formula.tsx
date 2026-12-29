import katex from "katex";
import { cn } from "@/lib/cn";

export interface MathFormulaProps {
  /** Curated or validated internal LaTeX expression (never arbitrary HTML). */
  tex: string;
  /** Render centered block equation when true, inline otherwise. */
  display?: boolean;
  /** Optional accessible text description complementing KaTeX MathML. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Theme-aware KaTeX formula renderer safe in both Server and Client Components.
 * Always keeps `trust: false` and `strict: "ignore"` to disable unsafe macros.
 */
export function MathFormula({
  tex,
  display = false,
  ariaLabel,
  className,
}: MathFormulaProps) {
  let html = "";
  let failed = false;

  try {
    html = katex.renderToString(tex, {
      displayMode: display,
      output: "htmlAndMathml",
      throwOnError: true,
      trust: false,
      strict: "ignore",
    });
  } catch {
    failed = true;
    html = katex.renderToString(tex, {
      displayMode: display,
      output: "htmlAndMathml",
      throwOnError: false,
      trust: false,
      strict: "ignore",
    });
  }

  const Wrapper = display ? "div" : "span";

  return (
    <Wrapper
      role={ariaLabel ? "math" : undefined}
      aria-label={ariaLabel}
      data-math-error={failed ? "true" : undefined}
      className={cn(
        display
          ? "my-1 overflow-x-auto text-center text-foreground"
          : "inline-block align-baseline text-foreground",
        className,
      )}
    >
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </Wrapper>
  );
}
