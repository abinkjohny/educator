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
4. **Register the module** in `lib/algorithms/<track>/index.ts` so routes, `generateStaticParams`, and the page list stay synchronized.

## Adding a Page

Pages in `app/(app)/` are built ahead of time. The build fails if one needs data from the request, such as cookies (`ensureStatic` in `app/(app)/layout.tsx`).

Every page is described once, and `lib/pages.ts` puts the full list together:

| Page | Where to describe it |
|---|---|
| A lab for an existing track | Nowhere else. Its registry entry provides the address, name, and description |
| A top-level page | `APP_NAV_ITEMS` in `lib/navigation.ts`, which also puts it in the sidebar and on the dashboard |
| Anything else, such as a new group of labs | `lib/pages.ts` |

If part of an address has no page of its own, such as `/smps/advanced/csp`, add it with `levelWithoutPage`. `bun run test` fails if a page has no entry, an entry has no page, or such a level is missing.

- **Breadcrumbs:** they come from the list, so a new entry needs no other change.
- **Title and description:** export them from the page file. The label becomes the title, and long descriptions are shortened at a sentence:

    ```tsx
    export const metadata = pageMetadata("/glossary");
    ```

- **Two addresses for one lab:** if a page opens a lab that also has its own address, as `/dsa` does, add it to `OPENS_LAB` in `lib/pages.ts`. Search engines are then pointed to the lab's own address, and the sitemap lists it once.

- **Links:** `bun run typecheck` rejects a `Link` to a page that doesn't exist. Give links kept in data the type `PageHref`, which also checks lab names. In a `Link` with an address built from a variable, only the browser tests check the last part.
- **Client components:** don't import `lib/pages.ts` into them. It loads every algorithm. Pass the entries they need from server code.

## Verification Checklist

- Add independent reference correctness tests (e.g., compare sorting output against `[...arr].sort((a, b) => a - b)` across empty, single, sorted, reverse, duplicate, and negative cases).
- Run `validateTraceInvariants(trace, definition.pseudocode)` from `lib/engine/testing.ts` and assert zero issues on every case.
- Reuse M3 components (`useTracePlayback`, `PlaybackControls`, `PseudocodePanel`, `TraceTable`, `VizLegend`) and **memoize `definition.run(input)` with `useMemo`**.
- Never use hard-coded hex colours inside `components/` (enforced by `tests/theme/theme-tokens.test.ts`).
- Always pair colours with text markers, borders, or CSS fill patterns.
- Update the matching Zensical User Guide page, `zensical.toml`, `README.md`, and `CHANGELOG.md`.
