<p align="center">
  <img src="public/brand/educator_icon.svg" alt="educator icon" width="72" height="72" />
</p>

<h1 align="center">educator</h1>

<p align="center">
  Open-source interactive Computer Science learning and examination preparation platform.
</p>

---

## Purpose

**educator** bridges two levels of Computer Science understanding for students with no prior programming background through university examinations and technical interviews:

1. **Everyday** — plain English, familiar analogies, visual explanations, and intuitive examples.
2. **Exam / Interview** — formal definitions, pseudocode, algorithms, mathematical reasoning, complexity, correctness, and technical applications.

Rather than a static collection of notes, educator is being built incrementally as an integrated learning environment with interactive laboratories, guided practice, revision facilities, and guest-first progress tracking.

## Project Status

educator is in **M0 — Repository Governance & Foundation**. Educational laboratories and the redesigned public homepage have not been implemented yet.

| Milestone | Scope | Status |
|---|---|---|
| M0 | Repository governance, licensing, templates, CI, Zensical docs foundation | In progress ([`#1`](https://github.com/abinkjohny/educator/issues/1)) |
| M1 | Design system, semantic tokens, Light / Dark / System theme architecture | Planned ([`#16`](https://github.com/abinkjohny/educator/issues/16)) |
| M2 | Public homepage and responsive application shell | Planned ([`#30`](https://github.com/abinkjohny/educator/issues/30)) |
| M3 | Reusable learning and algorithm execution engine | Planned ([`#31`](https://github.com/abinkjohny/educator/issues/31)) |
| M4 | DSA Learning Lab (sorting and binary search) | Planned ([`#32`](https://github.com/abinkjohny/educator/issues/32)) |
| M5 | DAA Learning Lab (asymptotics, paradigms, Master Theorem) | Planned ([`#33`](https://github.com/abinkjohny/educator/issues/33)) |
| M6 | SMPS Path Search Lab (9 search algorithms) | Planned ([`#34`](https://github.com/abinkjohny/educator/issues/34)) |
| M7 | SMPS Optimization Lab (TSP and local/stochastic search) | Planned ([`#35`](https://github.com/abinkjohny/educator/issues/35)) |
| M8 | Advanced SMPS Lab (Minimax, Alpha-Beta, AO*, Planning, CSP) | Planned ([`#36`](https://github.com/abinkjohny/educator/issues/36)) |
| M9 | Safe Virtual Linux Terminal simulator | Planned ([`#37`](https://github.com/abinkjohny/educator/issues/37)) |
| M10 | Exam & Interview Prep (Pen & Paper, quizzes, flashcards, matrix, glossary) | Planned ([`#38`](https://github.com/abinkjohny/educator/issues/38)) |
| M11 | Guest-first local persistence (and deferred optional WorkOS boundary) | Planned ([`#39`](https://github.com/abinkjohny/educator/issues/39)) |
| M12 | Documentation, QA audit, and public release readiness | Planned ([`#40`](https://github.com/abinkjohny/educator/issues/40)) |

## Screenshots

No product screenshots yet. Screenshots will be added once the design system (M1) and homepage/application shell (M2) are implemented.

## Technology Stack

### Currently installed

| Area | Technology |
|---|---|
| Framework | Next.js `16.5.3` (App Router, Turbopack, Cache Components) |
| UI | React `19.3.1` |
| Language | TypeScript `^5` (`strict: true`) |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) |
| Icons | Lucide React `^1.96.0` |
| State | Zustand `^5.1.1` (used selectively alongside React state) |
| Package Manager | Bun `1.3.14` |
| Linting | ESLint `^10` (`eslint-config-next@16.5.3`) |

### Planned in upcoming milestones

- **Documentation:** Zensical (M0-10, [`#11`](https://github.com/abinkjohny/educator/issues/11))
- **Math & Visualization:** KaTeX, SVG, Canvas, D3 selectively
- **Testing:** Vitest, React Testing Library, Playwright (M1-12, [`#28`](https://github.com/abinkjohny/educator/issues/28))
- **Authentication:** WorkOS AuthKit (explicitly deferred; guest access remains mandatory)

## Installation

Prerequisites: [Bun](https://bun.sh/) `1.3.14` (or compatible) and Git.

```bash
git clone https://github.com/abinkjohny/educator.git
cd educator
bun install --frozen-lockfile
```

## Development

```bash
# Start the local development server
bun run dev

# Generate Next.js route types and run strict TypeScript checking
bun run typecheck

# Run ESLint
bun run lint

# Build for production
bun run build

# Serve the production build locally
bun run start
```

Open [http://localhost:3000](http://localhost:3000) to view the running application.

## Usage

During M0, the root route renders the preserved initial Next.js scaffold while repository governance, CI, and documentation are established. Interactive learning modules will ship incrementally starting from M1 (theme & design system) and M2 (homepage & app shell).

## Documentation

The official documentation platform will use **Zensical** (User Guide + Developer Guide), tracked in [`#11`](https://github.com/abinkjohny/educator/issues/11). GitHub Wiki is intentionally disabled.

## Contributing

educator uses an **issue-first, PR-based** workflow:

- **Default branch:** `development` (active integration)
- **Stable branch:** `main` (release PRs from `development` → `main`)
- **Merge strategy:** Rebase and merge only (linear history enforced)
- **Commit style:** Conventional Commits (`<type>(<scope>): <description>`) with `Refs #N` / `Closes #N`

Track open work in [GitHub Issues](https://github.com/abinkjohny/educator/issues) and [Milestones](https://github.com/abinkjohny/educator/milestones). Dedicated root governance files (`CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`, and `CHANGELOG.md`) are tracked in [`#12`](https://github.com/abinkjohny/educator/issues/12)–[`#15`](https://github.com/abinkjohny/educator/issues/15).

## License

Copyright 2026 BrightMinds Academy.

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for details.
