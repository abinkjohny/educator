# Development Setup

## Prerequisites

- **Git** (`2.43+`)
- **Bun** (`1.3.14` — pinned via `packageManager` in `package.json`)
- **uv** (optional, to build or preview Zensical documentation locally)

## Clone & Install

```bash
git clone https://github.com/codestuary-labs/educator.git
cd educator
bun install --frozen-lockfile
```

## Application Commands

| Command | Purpose |
|---|---|
| `bun run dev` | Start Next.js 16 development server at `http://localhost:3000` |
| `bun run typecheck` | Run `next typegen && tsc --noEmit` (strict mode) |
| `bun run lint` | Run ESLint (`eslint-config-next` 16.5.3) |
| `bun run test` | Run Vitest + React Testing Library suite once |
| `bun run test:watch` | Run Vitest in interactive watch mode |
| `bun run test:e2e` | Build the app, then run the Playwright browser tests |
| `bun run build` | Create production build via Turbopack |
| `bun run start` | Serve the production build |
| `bun audit --audit-level=high` | Check installed dependencies for high/critical advisories |

## Site Address

Canonical links and the sitemap need the public address of the site. Vercel provides it during the build. On any other host, set it yourself:

```bash
SITE_URL=https://example.org bun run build
```

Without it, they point to `http://localhost:3000`.

## Browser Tests

The Playwright suite in `e2e/` opens the production build in Chromium. CI runs it on every pull request as **Browser Tests**.

Download the browser once, and again after a Playwright update:

```bash
bunx playwright install --only-shell chromium
```

Run everything, or only the tests whose name matches:

```bash
bun run test:e2e
bun run test:e2e --grep "/dsa/bubble-sort"
```

The command builds the app and serves it on port `3100`. To skip the build while you edit tests, keep `bun run start --port 3100` running in another terminal. Rebuild and restart it when you change the app.

| File | What it checks |
|---|---|
| `e2e/errors.spec.ts` | Unknown addresses answer 404 and keep the sidebar, and a crashed lab can start again |
| `e2e/journeys.spec.ts` | Playing a trace, saving a shell file, using a lab with **Tab** and **Space** only, reloading in the dark theme, and dragging and adding TSP cities |
| `e2e/pages.spec.ts` | Every page: no sideways scrolling, cut-off breadcrumbs, or second mode switch from 320 px to 1280 px, no console errors, no links to missing pages, and no critical or serious [axe](https://github.com/dequelabs/axe-core) issue or skipped heading level in either theme |
| `e2e/shell.spec.ts` | The sidebar stays in view and stays collapsed after a reload, the menu keeps focus and scrolling to itself, and breadcrumbs lead back up |
| `e2e/titles.spec.ts` | Every page is prerendered and has its own title, description, and canonical link, and the sitemap lists each lab once |
| `e2e/routes.ts` | The addresses to visit, taken from the [page list](content-authoring.md#adding-a-page) |

- **New pages:** every page in the page list is covered automatically.
- **Accessibility issues:** fix them instead of turning a rule off. If one has to wait, exclude only that rule on that page and add the issue number in a comment.
- **Failures in CI:** download **browser-test-report** from the run's summary page, then open a trace with `bunx playwright show-trace <path to trace.zip>`.

The accessibility checks don't cover hover colours, screen reader output, or whether a label makes sense. Check those by hand.

## Documentation Commands (Zensical)

Build with strict warning checking:

```bash
uvx zensical==0.1.8 build --clean --strict
```

Preview locally with live reload:

```bash
uvx zensical==0.1.8 serve
```

Generated output is written to `site/` (ignored by Git).
