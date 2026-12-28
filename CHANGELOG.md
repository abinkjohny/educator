# Changelog

All notable changes to **educator** will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases will adhere to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) once the first tagged release is published.

## [Unreleased]

### Added

- Preserved initial Next.js `16.5.3`, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, and Bun `1.3.14` scaffold (`5494f98`).
- Ignored local reference prototype in `.gitignore`, moved `educator_icon.svg` and `educator_logo.svg` to `public/brand/`, and recorded `lucide-react` and `zustand` dependencies (PR `#41`, closes `#2`).
- Added route-aware `typecheck` script (`next typegen && tsc --noEmit`), verbatim Apache License 2.0 (`LICENSE`), `NOTICE` (`Copyright 2026 BrightMinds Academy`), and `"license": "Apache-2.0"` metadata in `package.json` (PR `#42`, closes `#3`, `#4`).
- Replaced template `README.md` with Educator overview, added structured `.github/ISSUE_TEMPLATE/` forms and `.github/PULL_REQUEST_TEMPLATE.md`, and configured repository topics (PR `#43`, closes `#5`, `#7`, `#9`).
- Added `.github/workflows/ci.yml` quality gates workflow (`Quality Gates`: frozen install, typecheck, lint, build, `bun audit --audit-level=high`) (PR `#44`, `#10`).
- Added Zensical documentation foundation (`zensical.toml`, initial User Guide and Developer Guide in `docs/`) and strict CI `Docs Build` job (PR `#45`, `#11`).
- Added `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`, and `CHANGELOG.md` (`#12`–`#15`).

## Release Workflow

1. All post-bootstrap changes enter `development` through pull requests using **rebase and merge only**.
2. Because `development` is the default branch during active development, `Closes #N` keywords in PRs targeting `development` close linked issues automatically on merge.
3. Promote releases from `development` to `main` via a release pull request after verifying all checks and updating this changelog from `[Unreleased]` to a versioned section (`## [x.y.z] - YYYY-MM-DD`).
4. If the repository default branch changes to `main` in the future, reassess the issue-closing workflow for PRs targeting `development`.
