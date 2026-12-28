# Content Authoring Guide

Every algorithm lab in **educator** separates pure execution logic from React UI rendering so educational content stays accurate, testable, and reusable across visualizers, trace tables, and Pen & Paper exercises.

## Adding a New Algorithm Module

1. **Create a pure module** under `lib/algorithms/<track>/<slug>.ts` with zero React, DOM, or styling imports.
2. **Export metadata** matching `AlgorithmMetadata` (or the track's extension such as `DsaAlgorithmMetadata`):
   - `everyday`: plain-English `summary` and familiar `analogy`.
   - `exam`: `formalDefinition`, `properties`, `commonMistakes`, and `applications`.
   - `complexity`: `best`, `average`, `worst`, `space`, and explicit `assumptions`.
   - `completeness` / `optimality` notes with assumptions whenever applicable.
   - `pseudocode`: 1-indexed `PseudocodeLine[]` array matching trace `pseudocodeLine` references.
   - `pythonTemplate`: readable, read-only Python reference implementation.
   - `workedExample` and `practiceQuestions`: every MCQ option must include an explanation covering why it is right or wrong.
3. **Implement `run(input)`** using `createTraceBuilder` from `lib/engine/trace.ts`:
   - Record immutable state snapshots via the builder (never mutate previous steps or caller input arrays).
   - Include `everyday` and `exam` explanations on every step.
   - Mark `isComplete: true` strictly on the final step (including explicit `kind: "error"` precondition rejections such as unsorted Binary Search input).
4. **Register the module** in `lib/algorithms/<track>/index.ts` so routes and `generateStaticParams` automatically stay synchronized.

## Verification Checklist

- Add independent reference correctness tests (e.g., compare sorting output against `[...arr].sort((a, b) => a - b)` across empty, single, sorted, reverse, duplicate, and negative cases).
- Run `validateTraceInvariants(trace, definition.pseudocode)` from `lib/engine/testing.ts` and assert zero issues on every case.
- Reuse M3 components (`useTracePlayback`, `PlaybackControls`, `PseudocodePanel`, `TraceTable`, `VizLegend`) and **memoize `definition.run(input)` with `useMemo`**.
- Never use hard-coded hex colours inside `components/` (enforced by `tests/theme/theme-tokens.test.ts`).
- Always pair colours with text markers, borders, or CSS fill patterns.
- Update the matching Zensical User Guide page, `zensical.toml`, `README.md`, and `CHANGELOG.md`.
