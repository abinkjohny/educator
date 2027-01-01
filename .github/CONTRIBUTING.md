# Contributing to educator

Thank you for your interest in contributing to **educator**. The project follows an **issue-first, PR-based** workflow designed to keep changes small, accurate, reviewable, and educational.

## Prerequisites & Local Setup

- **Git** (`2.43+`)
- **Bun** (`1.3.14`)
- **uv** (optional, for local Zensical docs builds)

```bash
git clone https://github.com/codestuary-labs/educator.git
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

1. Check [GitHub Issues](https://github.com/codestuary-labs/educator/issues) and [Milestones](https://github.com/codestuary-labs/educator/milestones) before starting work.
2. Open or pick up an issue using the structured templates in `.github/ISSUE_TEMPLATE/`.
3. Verify parent issue links, dependencies, acceptance criteria, testing, and documentation expectations.
4. Keep feature work scoped to one issue (or a small closely linked set).
5. Before closing an issue, tick each criterion and link the test, commit or screenshot that shows it. Move unmet criteria to a new issue. `Closes #N` closes the issue on merge, so do this before merging.

## Branch Strategy

| Branch | Purpose |
|---|---|
| `staging` | The latest release |
| `development` | Default branch and active integration target |
| `feature/*` | New features |
| `fix/*` | Bug fixes |
| `docs/*` | Documentation changes |
| `chore/*` | Governance, tooling, and maintenance |

- **Changes** go to `development` through a pull request, using **Rebase and merge** after at least one approving review. The repository owner can merge without one.
- **Releases** go from `development` to `staging` through a release pull request, using a **merge commit** so that both branches keep the same commits. `staging` takes no other pull requests, enforced by the `Release Source` check.
- Direct pushes to either branch are blocked for everyone, and squash merging is disabled.

## Versions and Releases

Versions are `v{x}.{y}.{z}`:

| Release | Version change | Example |
|---|---|---|
| Fixes between milestones | Raises `z` | v1.9.0 to v1.9.1 |
| Completed milestone | Raises `y`, resets `z` to 0 | v1.9.1 to v1.10.0 |
| Public release at the end of M12 | Raises `x`, resets `y` and `z` to 0 | v2.0.0 |

Every release before v2.0.0 is a **pre-release**, because the accessibility, security, and performance audits planned for M12 aren't done yet.

To release a version:

1. Open a pull request to `development` that renames `[Unreleased]` in `CHANGELOG.md` to the version and date, and updates the version in `package.json`, `README.md`, and `docs/index.md`.
2. Once it is merged, open the release pull request from `development` to `staging`.
3. Tag the merge commit on `staging` with the version, and publish a GitHub release from the tag. Mark it as a pre-release until v2.0.0.

## Commit Standards

Use **Conventional Commits**:

```text
<type>(<scope>): <description> Refs #N
```

- Use `Refs #N` while an issue is in progress.
- Use `Closes #N` in the PR description (or completing commit) only when **all** acceptance criteria are met and ticked.
- Use genuine author identity only; do not fabricate identities, backdate commits, or add unrequested co-author trailers.
- Keep commits small, logically separated, and reviewable.

## Pull Request Process

- Fill out `.github/PULL_REQUEST_TEMPLATE.md` completely.
- Aim for ~1.5–2.5K LOC or smaller; split larger work into stacked or sequential PRs.
- All automated CI checks (`Quality Gates`, `Browser Tests`, and `Docs Build`) must pass.
- Merge as described in [Branch Strategy](#branch-strategy).

## Testing, Accessibility & Documentation

- Run `typecheck`, `lint`, `build`, `test`, and `test:e2e` before opening a PR. See [Browser Tests](../docs/developer-guide/development-setup.md#browser-tests) for the browser download.
- Ensure keyboard operability, visible focus states, WCAG contrast in both Light and Dark modes, and `prefers-reduced-motion` support for UI changes.
- Update the User Guide and/or Developer Guide in `docs/` alongside features — do not defer documentation to release time.
- Verify educational accuracy: plain-English intuition, formal definitions, formulas, pseudocode, edge cases, and traces generated from genuine algorithm execution.

## Licensing

By submitting a contribution to **educator**, you agree that your contribution will be licensed under the **Apache License, Version 2.0** (see [LICENSE](../LICENSE) and [NOTICE](../NOTICE)).
