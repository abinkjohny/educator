# Algorithm Engine & Visualization Contracts

Milestone **M3** establishes a single pure TypeScript execution engine so every visualization and Pen & Paper walkthrough is driven by genuine algorithm transitions — never duplicated or faked animation logic.

## Architecture

```mermaid
flowchart LR
  Input["Algorithm Input"] --> Def["AlgorithmDefinition\n(lib/engine/types.ts)"]
  Meta["AlgorithmMetadata\n(lib/engine/metadata.ts)"] --> Def
  Def --> Builder["createTraceBuilder\n(lib/engine/trace.ts)"]
  Builder --> Trace["Immutable TraceResult\n(0..n-1)"]
  Trace --> Validator["validateTraceInvariants\n(lib/engine/testing.ts)"]
  Trace --> Hook["useTracePlayback\n(lib/engine/playback.ts + hook)"]
  Hook --> Controls["PlaybackControls\n(Everyday / Exam)"]
  Hook --> Pseudo["PseudocodePanel\n(active line sync)"]
  Hook --> Table["TraceTable\n(live or reveal-next-step)"]
  Hook --> Viz["Lab Visualizer + VizLegend\n(11 states)"]
```

## Module Map

### Pure Engine (`lib/engine/` — Zero React/DOM Imports)

| File | Responsibility |
|---|---|
| `types.ts` | `AlgorithmDefinition`, `TraceStep`, `TraceResult`, `TraceEventKind`, `TraceExplanation`, `PseudocodeLine`, `VizStateKey` (11 states) |
| `metadata.ts` | `AlgorithmMetadata`, `ComplexityProfile`, `GuaranteeNote` (requires explicit assumptions) |
| `trace.ts` | `createTraceBuilder<TInput, TState, TResult>()` — deep-clones and freezes every step snapshot |
| `testing.ts` | `validateTraceInvariants(trace, pseudocode)` — checks step order, snapshot links, explanations, pseudocode line bounds, highlight keys, and completion flag |
| `rng.ts` | Deterministic Mulberry32 `createSeededRng(seed)` for stochastic optimization labs (M7) and tests |
| `playback.ts` | Pure playback reducer (`idle` / `playing` / `paused` / `complete`), clamping, and speed presets. The timer sends `TICK`, which keeps playing until the last step; `STEP_FORWARD` is a manual step, so it pauses |
| `viz-states.ts` | Single mapping from all 11 `VizStateKey` values to labels, non-colour cues, and M1 CSS classes |

### Reusable UI (`components/engine/` — Semantic Tokens Only)

| File | Responsibility |
|---|---|
| `use-trace-playback.ts` | `useReducer` + leak-free timer cleanup + `prefers-reduced-motion` awareness |
| `playback-controls.tsx` | Reset, Previous, Play/Pause/Replay, Next, scrubber, speed selector, Everyday/Exam narration, scoped keyboard shortcuts (`Space`, `ArrowLeft`/`Right`, `Home`/`End`). Check `canUseShortcut(event)` from `lib/keyboard.ts` before handling any page-level key |
| `pseudocode-panel.tsx` | Numbered lines with active highlight, `▸` non-colour marker, and `aria-current="step"` |
| `trace-table.tsx` | Generic column trace table supporting optional `revealedCount` for M10 Pen & Paper |
| `viz-legend.tsx` | Renders full or filtered legends for all 11 semantic visualization states |

## Reference Implementation

The homepage Binary Search preview (`lib/preview/binary-search.ts` + `components/marketing/interactive-preview.tsx`) implements `binarySearchDefinition` directly on this engine.

## Adding a New Algorithm (M4–M8 Checklist)

1. Define `input`, `state`, `result`, `pseudocode`, and `AlgorithmMetadata` (including assumptions for completeness/optimality).
2. Implement `run(input)` using `createTraceBuilder` with non-empty `everyday` and `exam` explanations on every step.
3. Add Vitest unit tests covering edge cases and asserting `validateTraceInvariants(trace, def.pseudocode)` returns `[]`.
4. Build a focused Client Component consuming `useTracePlayback` (memoize `def.run(input)` with `useMemo` so playback only resets when inputs change), `PlaybackControls`, `PseudocodePanel`, `TraceTable`, and `VizLegend`.
