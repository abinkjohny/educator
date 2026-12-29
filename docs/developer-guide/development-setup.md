# Development Setup

## Prerequisites

- **Git** (`2.43+`)
- **Bun** (`1.3.14` — pinned via `packageManager` in `package.json`)
- **uv** (optional, to build or preview Zensical documentation locally)

## Clone & Install

```bash
git clone --branch development https://github.com/abinkjohny/educator.git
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
| `bun run build` | Create production build via Turbopack |
| `bun run start` | Serve the production build |
| `bun audit --audit-level=high` | Check installed dependencies for high/critical advisories |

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
