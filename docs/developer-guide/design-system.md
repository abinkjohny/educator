# Design System & Theme Architecture

educator treats theming as a first-class architectural layer so every page, code block, formula, and algorithm laboratory stays consistent across **Light**, **Dark**, and **System** appearance modes.

## Brand Identity

Brand values are derived directly from the preserved SVG assets in `public/brand/`:

- `public/brand/educator_icon.svg` — Rounded-square badge split diagonally in `#0F62FE` (blue) and `#0D9488` (teal) with a white terminal chevron and white 3-node rising path.
- `public/brand/educator_logo.svg` — Full lockup pairing the badge with the `#111827` wordmark.

To preserve the original SVG files byte-for-byte while supporting dark mode, `components/brand/educator-mark.tsx` renders `/brand/educator_icon.svg` beside a live `educator` wordmark styled with `text-foreground`.

## Token Flow

```mermaid
flowchart LR
  Tokens["styles/tokens.css\n(Brand, Type, Space, Motion)"] --> Globals["app/globals.css\n(@theme inline + @custom-variant dark)"]
  Light["styles/themes/light.css\n(:root / data-theme=light)"] --> Globals
  Dark["styles/themes/dark.css\n(data-theme=dark)"] --> Globals
  Viz["styles/themes/visualization.css\n(11 semantic viz states)"] --> Globals
  Globals --> Primitives["components/ui/* & components/theme/*"]
```

## Appearance Mode vs Brand Theme

- **Appearance mode (`data-theme`):** `light` or `dark` (user preference can be `light`, `dark`, or `system`).
- **Brand theme (`data-brand`):** currently `educator` only, reserving a clean CSS attribute seam if additional brand palettes are approved later.

## Theme Provider Architecture (Why Not `next-themes`?)

We evaluated `next-themes` against Next.js `16.5.3` and React `19.3.1`. Because `next-themes` renders an inline `<script>` inside a Client Component, React 19 emits a client-component `<script>` warning.

Instead, following Next.js 16's `preventing-flash-before-hydration.md` guide, educator uses a tiny zero-dependency implementation:

- `lib/theme.ts` — shared types, safe `localStorage` persistence (`educator-theme`), `prefers-color-scheme` resolution, and `THEME_PREHYDRATION_SCRIPT`.
- `app/layout.tsx` — renders `THEME_PREHYDRATION_SCRIPT` synchronously in the Server Component `<head>` with `suppressHydrationWarning` on `<html>`, preventing flashes before first paint while preserving static prerendering under `cacheComponents: true`.
- `components/theme/theme-provider.tsx` — single root provider using `useSyncExternalStore` for hydration-safe `mounted` state, live `matchMedia` change listener, and cross-tab `storage` event synchronization. Theme state is **not** duplicated in Zustand.

## Algorithm Visualization State Contract

Every future laboratory shares the same 11 semantic states defined in `styles/themes/visualization.css`, always paired with a non-colour cue:

| State | Token Prefix | Non-Colour Cue |
|---|---|---|
| Unvisited / Default | `--ed-viz-default-*` | Solid thin border |
| Current | `--ed-viz-current-*` | `CUR` label, bold outline |
| Frontier / OPEN | `--ed-viz-frontier-*` | `OPEN` label, dashed border (`.ed-viz-pattern-frontier`) |
| Visited / CLOSED | `--ed-viz-visited-*` | `CLOSED` label, dot-grid tint (`.ed-viz-pattern-visited`) |
| Final Path | `--ed-viz-path-*` | `PATH` label, bold border |
| Start | `--ed-viz-start-*` | `S` badge marker |
| Goal | `--ed-viz-goal-*` | `G` badge marker |
| Wall | `--ed-viz-wall-*` | `WALL` label, diagonal hatch (`.ed-viz-pattern-wall`) |
| Conflict | `--ed-viz-conflict-*` | `!` marker, cross-hatch (`.ed-viz-pattern-conflict`) |
| Success | `--ed-viz-success-*` | `✓` marker, solid border |
| Failure | `--ed-viz-failure-*` | `✕` marker, dotted border |

## Foundational UI Primitives

Components in `components/ui/` consume semantic Tailwind tokens exclusively (enforced by `tests/theme/theme-tokens.test.ts` with zero hard-coded hex colours):

- `Button` (`primary`, `secondary`, `outline`, `ghost`, `danger`; `sm`, `md`, `lg`)
- `Input` & `Select` (native controls with `invalid` / `aria-invalid` styling)
- `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`); `CardTitle` is an `h2`, or an `h3` with `level={3}`
- `Badge` (`neutral`, `primary`, `accent`, `success`, `warning`, `error`, `info`)
- `Tabs` (roving `tabIndex`, ArrowLeft/ArrowRight/Home/End keyboard navigation)
- `Table` (semantic table elements in a `ScrollArea`; set a maximum height with `frameClassName`)
- `ScrollArea` (scroll container that is a named tab stop while its content does not fit)
- `Progress` (`role="progressbar"`, `tabular-nums`)
- `CodeBlock` (light/dark tokens + copy button with safe clipboard fallback)
- `EmptyState` (message and **Clear filters** button, for a list whose filters match nothing)
- `Dialog` (native HTML `<dialog>` with built-in focus trapping and Escape handling)

## Page Header and Headings

Start every app page with `PageHeader` from `components/shell/`. It has the page's only `h1` (enforced by `tests/shell/page-header.test.tsx`):

```tsx
<PageHeader
  title={metadata.name}
  summary={
    <ModeText everyday={metadata.everyday.summary} exam={metadata.exam.formalDefinition} />
  }
  actions={<Button onClick={handleReset}>Reset workspace</Button>}
/>
```

- **Text that depends on the mode:** use `ModeText` from `components/learning/`. It adds a badge with the current mode, so learners can see why the text changed. For a longer block, put one `ModeBadge` above it.
- **Mode switch:** don't add one to a page. The top bar has it, or the strip below it on small screens.
- **Heading levels:** go down one level at a time. The browser tests check this on every page.

## When Something Goes Wrong

| Situation | What learners see | File |
|---|---|---|
| Unknown lab, such as `/dsa/unknown` | **Page not found**, with the sidebar and links to each track | `app/(app)/not-found.tsx` |
| Address without any route | The same page | `app/not-found.tsx` |
| A page crashes while rendering | **Something went wrong**, with **Try again**. The sidebar keeps working, and the error is logged to the console | `app/(app)/error.tsx` |
| Filters match nothing | `EmptyState` with **Clear filters** | The page itself |

- Next.js sends both not-found pages along with every page, so keep them small.
- `EmptyState` disappears when the filters are cleared. Move focus to a filter in `onClear`, so keyboard users don't lose their place.

## Responsive Layout

Pages must fit from 320 px wide without scrolling sideways.

- Give every grid a base column: `grid grid-cols-1 xl:grid-cols-12`, not `grid xl:grid-cols-12`. Without it, the grid grows to its widest child on phones (enforced by `tests/ui/responsive-grids.test.ts`).
- Put wide or tall content such as trees and search grids in a `ScrollArea` with a `label`. Tables, pseudocode, code blocks, and display formulas already have one.
- Don't use `overflow-auto` classes directly: not every browser lets the keyboard reach such a panel (enforced by `tests/ui/scroll-area.test.tsx`).
- Let the direct children of a `ScrollArea` grow with their content, for example with `w-max min-w-full`. Their size is what tells the panel that it needs to scroll.

## Readable Text

- Use the text tokens at full strength. Don't fade text with `opacity-*` classes: the contrast checks can't see the result (enforced by `tests/theme/theme-tokens.test.ts`).
- To make a label quieter, use `text-muted` or a smaller size.

## Boards and Grids for Screen Readers

- Use `role="table"` with `role="row"` and `role="cell"` for boards and search grids. `role="grid"` promises arrow-key movement between cells, so use it only if you add that.
- Add `className="contents"` to row and cell wrappers to keep the CSS grid layout.
- Put a real `<button>` inside a cell that can be clicked.
- Start the accessible name with the text shown in the cell, then its meaning and position: `WALL, wall, row 0, column 0, cost 1`.

## Running Automated Tests

```bash
bun run test
```

The test suite (`vitest` + React Testing Library + `jsdom`) checks:

- 1:1 token parity and WCAG AA contrast (`>= 4.5:1` for every text token on every surface, `>= 3.0:1` UI boundaries/focus ring) across Light, Dark, and all 11 visualization states, including labels on hatch and dot patterns
- Scroll containers that can be reached by keyboard
- Absence of hard-coded hex colours in `components/`
- Theme resolution, blocked-storage resilience, live OS preference changes, cross-tab sync, pre-hydration script execution, and keyboard navigation
- Core UI primitive rendering, ARIA attributes, and keyboard interactions
