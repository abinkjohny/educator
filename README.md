<p align="center">
  <img src="public/brand/educator_icon.svg" alt="educator icon" width="72" height="72" />
</p>

<h1 align="center">educator</h1>

<p align="center">
  Open-Source Interactive Computer Science Learning Platform
</p>

<p align="center">
  <a href="https://github.com/codestuary-labs/educator/releases/tag/v1.10.0"><img src="https://img.shields.io/badge/pre--release-v1.10.0-0d9488?style=flat-square" alt="Latest pre-release v1.10.0" /></a>
  <a href="#purpose"><img src="https://img.shields.io/badge/mode-Everyday%20%2B%20Exam-4b5563?style=flat-square" alt="Dual mode: Everyday and Exam" /></a>
  <a href="#usage"><img src="https://img.shields.io/badge/guest--first-no%20sign--in-111827?style=flat-square" alt="Guest-first, no sign-in required" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-0f62fe?style=flat-square" alt="Apache-2.0 License" /></a>
</p>

<p align="center">
  <a href="#technology-stack"><img src="https://img.shields.io/badge/Next.js-16.5.3-000000?logo=next.js&amp;logoColor=white&amp;style=flat-square" alt="Next.js 16.5.3" /></a>
  <a href="#technology-stack"><img src="https://img.shields.io/badge/React-19.3.1-20232a?logo=react&amp;logoColor=61dafb&amp;style=flat-square" alt="React 19.3.1" /></a>
  <a href="#technology-stack"><img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&amp;logoColor=white&amp;style=flat-square" alt="TypeScript 5" /></a>
  <a href="#technology-stack"><img src="https://img.shields.io/badge/Tailwind%20CSS-4.3.3-06b6d4?logo=tailwindcss&amp;logoColor=white&amp;style=flat-square" alt="Tailwind CSS 4.3.3" /></a>
  <a href="#technology-stack"><img src="https://img.shields.io/badge/Bun-1.3.14-111827?logo=bun&amp;logoColor=white&amp;style=flat-square" alt="Bun 1.3.14" /></a>
  <a href="#technology-stack"><img src="https://img.shields.io/badge/Vitest-5.1.2-6e9f18?logo=vitest&amp;logoColor=white&amp;style=flat-square" alt="Vitest 5.1.2" /></a>
  <a href="docs/index.md"><img src="https://img.shields.io/badge/docs-Zensical-0d9488?style=flat-square" alt="Documentation built with Zensical" /></a>
</p>

<br />

---

## Purpose

**educator** bridges two levels of Computer Science understanding for students with no prior programming background through university examinations and technical interviews:

1. **Everyday** — plain English, familiar analogies, visual explanations, and intuitive examples.
2. **Exam / Interview** — formal definitions, pseudocode, algorithms, mathematical reasoning, complexity, correctness, and technical applications.

Rather than a static collection of notes, educator is being built incrementally as an integrated learning environment with interactive laboratories, guided practice, revision facilities, and guest-first progress tracking.

## Project Status

> **educator is in pre-release until v2.0.0.** You can use every lab, but some examples are still being corrected (M10.3), and the accessibility, security, and performance audits (M12) aren't done yet.

educator has completed **M0 — Repository Governance & Foundation**, **M1 — Design System & Theme Management**, **M2 — Homepage & Application Shell**, **M3 — Learning and Algorithm Engine**, **M4 — DSA Learning Lab**, **M5 — DAA Learning Lab**, **M6 — SMPS Path Search Lab**, **M7 — SMPS Optimization Lab**, **M8 — Advanced SMPS Lab**, **M9 — Safe Virtual Linux Terminal**, **M10 — Exam & Interview Preparation**, **M10.1 — Stabilisation**, and **M10.2 — App Shell & Navigation**. **M10.3 — Teaching Accuracy** is next.

| Milestone | Scope | Status |
|---|---|---|
| M0 | Repository governance, licensing, templates, CI, Zensical docs foundation | Completed ([`#1`](https://github.com/codestuary-labs/educator/issues/1)) |
| M1 | Design system, semantic tokens, Light / Dark / System theme architecture | Completed ([`#16`](https://github.com/codestuary-labs/educator/issues/16)) |
| M2 | Public homepage and responsive application shell | Completed ([`#30`](https://github.com/codestuary-labs/educator/issues/30)) |
| M3 | Reusable learning and algorithm execution engine | Completed ([`#31`](https://github.com/codestuary-labs/educator/issues/31)) |
| M4 | DSA Learning Lab (sorting and binary search) | Completed ([`#32`](https://github.com/codestuary-labs/educator/issues/32)) |
| M5 | DAA Learning Lab (asymptotics, paradigms, Master Theorem) | Completed ([`#33`](https://github.com/codestuary-labs/educator/issues/33)) |
| M6 | SMPS Path Search Lab (9 search algorithms) | Completed ([`#34`](https://github.com/codestuary-labs/educator/issues/34)) |
| M7 | SMPS Optimization Lab (TSP and local/stochastic search) | Completed ([`#35`](https://github.com/codestuary-labs/educator/issues/35)) |
| M8 | Advanced SMPS Lab (Minimax, Alpha-Beta, AO*, Planning, CSP) | Completed ([`#36`](https://github.com/codestuary-labs/educator/issues/36)) |
| M9 | Safe Virtual Linux Terminal simulator | Completed ([`#37`](https://github.com/codestuary-labs/educator/issues/37)) |
| M10 | Exam & Interview Prep (Pen & Paper, quizzes, flashcards, matrix, glossary) | Completed ([`#38`](https://github.com/codestuary-labs/educator/issues/38)) |
| M10.1 | Repairs to playback, the shell editor, keyboard use, phone layout, and accessibility, with browser tests | Completed ([`#243`](https://github.com/codestuary-labs/educator/issues/243)) |
| M10.2 | App shell and navigation (typed links, page titles, breadcrumbs, mobile menu) | Completed ([`#244`](https://github.com/codestuary-labs/educator/issues/244)) |
| M10.3 | Teaching accuracy (examples, presets, visuals, beginner foundations) | Next ([`#245`](https://github.com/codestuary-labs/educator/issues/245)) |
| M11 | Guest-first local persistence (and deferred optional WorkOS boundary) | Planned ([`#39`](https://github.com/codestuary-labs/educator/issues/39)) |
| M12 | Documentation, QA audit, and public release readiness | Planned ([`#40`](https://github.com/codestuary-labs/educator/issues/40)) |

## Screenshots

There are no product screenshots yet. They will be added before v2.0.0 ([`#233`](https://github.com/codestuary-labs/educator/issues/233)).

## Technology Stack

### Currently installed

| Area | Technology |
|---|---|
| Framework | Next.js `16.5.3` (App Router, Turbopack, Cache Components) |
| UI | React `19.3.1` |
| Language | TypeScript `^5` (`strict: true`) |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) |
| Icons | Lucide React `^1.96.0` |
| State | React state and context |
| Package Manager | Bun `1.3.14` |
| Linting | ESLint `^10` (`eslint-config-next@16.5.3`) |
| Testing | Vitest `5.1.2`, React Testing Library `16.3.3`, `jsdom` `31.3.0` |
| Browser Testing | Playwright `1.66.1` (Chromium), axe-core `4.14.1` |
| Documentation | Zensical `0.1.8` (`zensical.toml`, `docs/`, strict CI docs build) |
| Math Typesetting | KaTeX `0.19.4` (theme-aware `MathFormula` component, `trust: false`) |

### Planned in upcoming milestones

- **Authentication:** WorkOS AuthKit (explicitly deferred; guest access remains mandatory)

## Installation

Prerequisites: [Bun](https://bun.sh/) `1.3.14` (or compatible) and Git.

```bash
git clone https://github.com/codestuary-labs/educator.git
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

# Run unit and component tests
bun run test

# Run browser and accessibility tests (download the browser once first)
bunx playwright install --only-shell chromium
bun run test:e2e

# Build for production
bun run build

# Build Zensical documentation (strict)
uvx zensical==0.1.8 build --clean --strict

# Serve the production build locally
bun run start
```

Open [http://localhost:3000](http://localhost:3000) to view the running application.

## Usage

Visit `/` for the public Educator landing page featuring the interactive Binary Search preview, `/dashboard` for the 11-route learning shell, `/dsa` for the **DSA Learning Lab** (sorting & Binary Search), `/daa` for the **DAA Learning Lab** (Asymptotic Complexity, Greedy Activity Selection, DP 0/1 Knapsack, Backtracking N-Queens, and the KaTeX-powered Master Theorem solver), or `/smps` for the **SMPS Labs** (path search on an editable grid, optimization, and advanced topics). `/shell` is the **simulated Linux terminal**, and `/pen-and-paper`, `/practice`, `/flashcards`, and `/glossary` cover **exam and interview preparation**. Configure appearance and explanation-depth preferences at `/settings`.

## Documentation

The official documentation platform uses **Zensical** (User Guide + Developer Guide in `docs/`, configured in `zensical.toml`). GitHub Wiki is intentionally disabled.

## Contributing

educator uses an **issue-first, PR-based** workflow:

- **Pull requests** go to `development`. `staging` holds the latest release.
- **Commit style:** Conventional Commits (`<type>(<scope>): <description>`) with `Refs #N` / `Closes #N`
- **Rules** for branches, merging, versions, and closing issues are in [CONTRIBUTING.md](.github/CONTRIBUTING.md#branch-strategy)

Track open work in [GitHub Issues](https://github.com/codestuary-labs/educator/issues) and [Milestones](https://github.com/codestuary-labs/educator/milestones). See [CONTRIBUTING.md](.github/CONTRIBUTING.md), [CODE_OF_CONDUCT.md](.github/CODE_OF_CONDUCT.md), [SUPPORT.md](.github/SUPPORT.md), [SECURITY.md](.github/SECURITY.md), and [CHANGELOG.md](CHANGELOG.md).

## License

Copyright 2026 Codestuary Labs.

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for details.
