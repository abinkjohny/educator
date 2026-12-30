# Math Rendering (KaTeX)

**educator** renders mathematical notation (asymptotic bounds, recurrences, Master Theorem derivations) using **KaTeX** wrapped in `components/math/math-formula.tsx`.

## Usage

```tsx
import { MathFormula } from "@/components/math/math-formula";

<MathFormula tex="T(n) = 2T(n/2) + \Theta(n)" display ariaLabel="Merge Sort recurrence" />
```

- Safe in both **Server Components** and **Client Components** (pure synchronous `katex.renderToString`).
- Stylesheet `katex/dist/katex.min.css` is imported once in `app/layout.tsx`, and `app/globals.css` configures `.katex { color: inherit; }` so formulas follow the Light and Dark themes.
- Formulas with `display` sit in a `ScrollArea`, so a long one scrolls on narrow screens and can be scrolled by keyboard.
- Accessibility: emits `output: "htmlAndMathml"` so screen readers receive MathML alongside rendered glyphs, with optional `role="math"` and `ariaLabel`.

## Security & Trust Boundary

- `trust: false` is always enforced to disable unsafe KaTeX macros (`\url`, `\href`, `\htmlClass`, `\htmlData`, etc.).
- `strict: "ignore"` avoids noisy warnings while keeping output predictable.
- Only curated internal LaTeX strings or formulas assembled from validated bounded numeric inputs may be passed into `MathFormula`.
- Never pass raw untrusted user-authored HTML or arbitrary LaTeX strings directly into `MathFormula`.
- On malformed TeX, `MathFormula` falls back gracefully (`throwOnError: false`, `data-math-error="true"`) instead of crashing the React tree.
