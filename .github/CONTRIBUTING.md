# Contributing to educator

Thank you for your interest in contributing to **educator**. The project follows an **issue-first, PR-based** workflow designed to keep changes small, accurate, reviewable, and educational.

## Prerequisites & Local Setup

- **Git** (`2.43+`)
- **Bun** (`1.3.14`)
- **uv** (optional, for local Zensical docs builds)

```bash
git clone --branch development https://github.com/abinkjohny/educator.git
cd educator
bun install --frozen-lockfile
```

Run the development server and checks:

```bash
bun run dev
bun run typecheck
bun run lint
bun run build
bun audit --audit-level=high
```

Build or preview documentation locally:

```bash
uvx zensical==0.1.8 build --clean --strict
uvx zensical==0.1.8 serve
```

## Architecture Overview

See [docs/developer-guide/architecture.md](../docs/developer-guide/architecture.md) for the current layout and engineering principles. In short:

- Next.js `16.5.3` App Router (`app/` at repository root), React `19.3.1`, Tailwind CSS `4.3.3`, strict TypeScript.
- Keep pure algorithm logic separate from visualization components.
- Use Server Components for static content and Client Components for interactive experiences.
- Use semantic CSS custom properties mapped via Tailwind CSS 4 `@theme inline` rather than hard-coded component hex colours.

## Issue-First Workflow

1. Check [GitHub Issues](https://github.com/abinkjohny/educator/issues) and [Milestones](https://github.com/abinkjohny/educator/milestones) before starting work.
2. Open or pick up an issue using the structured templates in `.github/ISSUE_TEMPLATE/`.
3. Verify parent issue links, dependencies, acceptance criteria, testing, and documentation expectations.
4. Keep feature work scoped to one issue (or a small closely linked set).

## Branch Strategy

| Branch | Purpose |
|---|---|
| `staging` | Default branch: stable, released code |
| `development` | Active integration target for all pull requests |
| `feature/*` | New features |
| `fix/*` | Bug fixes |
| `docs/*` | Documentation changes |
| `chore/*` | Governance, tooling, and maintenance |

- Never push feature commits directly to `development` or `staging`.
- Target all feature, fix, docs, and chore pull requests to `development`. GitHub suggests `staging` for new pull requests, so change the base branch before you open one.
- Releases promote from `development` to `staging` via release pull requests.

## Commit Standards

Use **Conventional Commits**:

```text
<type>(<scope>): <description> Refs #N
```

- Use `Refs #N` while an issue is in progress.
- Use `Closes #N` in the PR description only when **all** acceptance criteria are satisfied. GitHub closes issues only from the default branch, so they stay open until the release pull request into `staging` is merged. List `Closes #N` there for every finished issue.
- Use genuine author identity only; do not fabricate identities, backdate commits, or add unrequested co-author trailers.
- Keep commits small, logically separated, and reviewable.

## Pull Request Process

- Fill out `.github/PULL_REQUEST_TEMPLATE.md` completely.
- Aim for ~1.5–2.5K LOC or smaller; split larger work into stacked or sequential PRs.
- All automated CI checks (`Quality Gates` and `Docs Build`) must pass.
- **PRs targeting `development`:** **Rebase and merge only** (linear history is enforced on `development`).
- **Release promotions (`development` → `staging`):** **Merge commit** (preserves commit history and avoids divergent branch SHAs between `development` and `staging`). Squash merging is disabled.

## Testing, Accessibility & Documentation

- Run `typecheck`, `lint`, `build`, and relevant tests before opening a PR (Vitest, React Testing Library, and Playwright land starting in M1-12).
- Ensure keyboard operability, visible focus states, WCAG contrast in both Light and Dark modes, and `prefers-reduced-motion` support for UI changes.
- Update the User Guide and/or Developer Guide in `docs/` alongside features — do not defer documentation to release time.
- Verify educational accuracy: plain-English intuition, formal definitions, formulas, pseudocode, edge cases, and traces generated from genuine algorithm execution.

## Licensing

By submitting a contribution to **educator**, you agree that your contribution will be licensed under the **Apache License, Version 2.0** (see [LICENSE](../LICENSE) and [NOTICE](../NOTICE)).
