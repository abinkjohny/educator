# Architecture

## Current Repository Layout

The project uses the Next.js 16 App Router with a root-level `app/` directory (no `src/` directory):

```text
educator/
├── .github/
│   ├── ISSUE_TEMPLATE/    # Structured GitHub issue forms
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml   # Automated quality & docs gates
├── app/
│   ├── (marketing)/       # Public landing page (/) with header & footer
│   ├── (app)/             # Learning shell + 11 workspace routes
│   ├── layout.tsx         # Shared root layout (Theme + LearningMode providers)
│   └── globals.css        # Tailwind v4 @theme inline + token imports
├── components/
│   ├── brand/             # EducatorMark lockup wrapping preserved icon SVG
│   ├── engine/            # Playback hook, controls, pseudocode, trace table, legend
│   ├── labs/              # LabPage, LabLayout, LabStudyTabs & AlgorithmNav, shared by all labs
│   ├── labs/daa/          # Complexity SVG, Activity, Knapsack, N-Queens, Master Theorem UI
│   ├── labs/dsa/          # Sorting bar & Binary Search visualizers, quiz, workspace
│   ├── labs/prep/         # Pen & Paper, Practice/Matrix, Flashcards, Glossary UI
│   ├── labs/shell/        # Sandboxed terminal, composer, VFS tree viewer, missions
│   ├── labs/smps/         # Path Search, TSP/Local Search, Adversarial, AO*/Planning, CSP
│   ├── learning/          # LearningModeProvider, LearningModeSwitcher & ModeText
│   ├── marketing/         # Public homepage sections, SiteHeader & SiteFooter
│   ├── math/              # Theme-aware KaTeX MathFormula renderer
│   ├── shell/             # AppShell, Breadcrumbs, PageHeader & TrackPlaceholder
│   ├── theme/             # ThemeProvider, ThemeSwitcher, ThemeToggle
│   └── ui/                # Semantic-token UI primitives
├── docs/                  # Zensical User Guide & Developer Guide
├── lib/
│   ├── algorithms/daa/    # Complexity, Greedy, DP, Backtracking, Master Theorem
│   ├── algorithms/dsa/    # Pure DSA sorting & Binary Search modules, presets, parser
│   ├── algorithms/smps/   # Path Search (9), Optimization (9), Advanced SMPS (7)
│   ├── engine/            # Pure TS contracts, metadata, trace, validator, RNG, playback
│   ├── prep/              # Pen & Paper, Quizzes, Revision Matrix, Flashcards, Glossary
│   ├── preview/           # Homepage preview delegating to shared Binary Search module
│   ├── shell/             # Sandboxed VFS, parser, allowlist executor, missions, composer
│   ├── breadcrumbs.ts     # The levels above a page
│   ├── navigation.ts      # Sidebar pages, link types & GitHub links
│   ├── pages.ts           # Every page, from navigation and the lab registries
│   ├── page-metadata.ts   # Page titles, descriptions & canonical links
│   ├── sidebar.ts         # Remembers a collapsed sidebar
│   ├── site.ts            # Site name & public address
│   └── ...                # theme, learning-mode, cn
├── public/brand/          # Preserved educator_icon.svg & educator_logo.svg
├── styles/
│   ├── tokens.css         # Base brand, type, spacing, radii & motion tokens
│   └── themes/            # light.css, dark.css, visualization.css
├── e2e/                   # Playwright journeys, phone layout & axe checks
├── tests/                 # Vitest + React Testing Library + WCAG contrast tests
├── AGENTS.md              # Next.js generated agent guidance
├── LICENSE                # Apache License 2.0
├── NOTICE                 # Copyright 2026 BrightMinds Academy
├── next.config.ts         # Turbopack, cacheComponents, partialPrefetching
├── package.json           # Scripts, Bun pin, Apache-2.0 metadata
├── playwright.config.ts   # Browser test configuration
├── tsconfig.json          # Strict TypeScript config (@/* -> ./*)
├── vitest.config.ts       # Vitest + jsdom configuration
└── zensical.toml          # Zensical documentation configuration
```

## Installed Baseline

- **Next.js `16.5.3`** with Turbopack, `cacheComponents: true`, and `partialPrefetching: true`
- **React `19.3.1`** and **React DOM `19.3.1`**
- **TypeScript `^5`** with `strict: true`
- **Tailwind CSS `4.3.3`** via `@tailwindcss/turbopack`
- **Lucide React `^1.96.0`** for icons
- State lives in React state and context. Zustand is installed but not used, and [#262](https://github.com/abinkjohny/educator/issues/262) removes it

## Engineering Principles

1. Strict TypeScript and explicit domain/algorithm state types.
2. Separate pure algorithm execution from UI visualization. Code in `lib/` never imports from `components/` or `app/`, and `bun run lint` rejects it.
3. Keep Server Components for static/server-rendered content and Client Components for interactive labs.
4. Keep dependencies minimal and avoid backend/database infrastructure without demonstrated need.
5. Never execute arbitrary user-provided shell commands or Python code.
6. Use semantic CSS custom properties mapped through Tailwind CSS 4 `@theme inline` (implemented in M1).

## Delivery Workflow

```mermaid
flowchart LR
  Issue["GitHub Issue (M0-M12)"] --> Branch["Feature / Chore / Docs Branch"]
  Branch --> PR["PR targeting development"]
  PR --> CI["CI: Quality Gates, Browser Tests & Docs Build"]
  CI --> Merge["Rebase and merge into development"]
  Merge --> Release["Release PR (merge commit): development -> staging"]
```

The rules for branches, versions, and releases are in [CONTRIBUTING](https://github.com/abinkjohny/educator/blob/development/.github/CONTRIBUTING.md#branch-strategy).
