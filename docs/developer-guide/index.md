# Developer Guide

This section documents how **educator** is structured, configured, verified, and extended.

## Contents

- **[Development Setup](development-setup.md)** — Prerequisites, installation, app scripts, and building these docs locally.
- **[Architecture](architecture.md)** — Current repository layout, core engineering principles, and the milestone delivery flow.
- **[Design System & Themes](design-system.md)** — Brand palette, CSS token flow, Light/Dark/System theme provider, visualization states, UI primitives, and test commands.
- **[Algorithm Engine](algorithm-engine.md)** — Pure execution contracts, immutable trace builder, playback hook, shared UI controls, and contributor checklist.
- **[Content Authoring](content-authoring.md)** — How to add algorithm modules, educational metadata, reference tests, and lab documentation.
- **[Math Rendering (KaTeX)](math-rendering.md)** — Theme-aware KaTeX rendering, MathML accessibility, and trust boundaries.
- **[SMPS Search Contracts](smps-search-contracts.md)** — Shared `SearchGrid`, deterministic tie-breaking, safety step caps, and Algorithm Race reuse.
- **[SMPS Optimization Contracts](smps-optimization-contracts.md)** — Seeded `createSeededRng` determinism, TSP `orderCrossoverOX` invariant, exact oracle cap, and 1D/2D landscape traps.
- **[Advanced SMPS Contracts](smps-advanced-contracts.md)** — Alpha-Beta equivalence, AO\* exact-cost oracle, STRIPS precondition verification, and CSP coloring checks.
- **[Shell Security Boundary](shell-security.md)** — Restricted parser, allowlist, path clamping, resource quotas, and ReDoS-safe literal `grep`.

Upcoming Developer Guide topics will land alongside their milestones:
- **M11:** Local persistence schema and optional authentication integration seam
