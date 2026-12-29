# Advanced SMPS Contracts

Pure TypeScript execution modules under `lib/algorithms/smps/advanced/` carry **zero React or DOM imports**:

```text
lib/algorithms/smps/advanced/
├── adversarial/
│   ├── types.ts        # GameNode, AlphaBetaBound, AdversarialState, AdversarialComparisonRow
│   ├── presets.ts      # 3 textbook game-tree presets + immutable updateLeafValue()
│   ├── minimax.ts      # Exact DFS backup (zero pruning)
│   ├── alpha-beta.ts   # Exact DFS backup with alpha >= beta cutoff tracking
│   └── index.ts        # Registry & runAdversarialComparison()
├── planning/
│   ├── types.ts        # AndOrGraphPreset, AoStarState, BlocksAction, GoalStackState
│   ├── ao-star.ts      # AO* with upward revision + computeExactAndOrCost() oracle
│   ├── blocks-world.ts # STRIPS Goal Stack planner + verifyBlocksWorldPlan() verifier
│   └── index.ts        # Registry & navigation metadata
└── csp/
    ├── types.ts        # ColorId, CspMapPreset, CspState, CspComparisonRow
    ├── maps.ts         # Australia, Hub & Rim, Diamond, Triangle UNSAT + isValidColoring()
    ├── backtracking.ts
    ├── forward-checking.ts
    ├── mrv.ts          # Forward Checking + MRV + degree tie-break
    └── index.ts        # Registry & runCspComparison()
```

## Correctness Invariants

1. **Alpha-Beta Equivalence:** `alphaBetaDefinition.run(tree).result.rootValue === minimaxDefinition.run(tree).result.rootValue` for every finite tree and leaf mutation.
2. **AO\* Optimality:** `aoStarDefinition.run(preset).result.rootCost === computeExactAndOrCost(preset)` on every acyclic preset.
3. **STRIPS Soundness:** Goal Stack Planning checks all preconditions before executing any queued operator, and every emitted plan passes `verifyBlocksWorldPlan(initial, plan, goal)` (delete list applied strictly before add list).
4. **CSP Soundness & UNSAT:** Every solved assignment passes `isValidColoring(map, assignments, colorCount)`; unsatisfiable instances (`triangle-unsat` with `2` colors) terminate with `solved: false`.
5. **Non-Colour Encoding:** Visualizers use `--ed-viz-*` tokens exclusively (verified by `tests/theme/theme-tokens.test.ts`), encoding MAX/MIN shapes, `PRUNED` dashes, AND arcs, `✓` solved flags, and `R`/`G`/`B`/`Y` badges alongside colour.
