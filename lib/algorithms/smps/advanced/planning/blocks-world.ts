import type {
  BlocksAction,
  BlocksWorldPreset,
  GoalStackResult,
  GoalStackState,
  PlanningMetadata,
} from "@/lib/algorithms/smps/advanced/planning/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export const BLOCKS_WORLD_PRESETS: readonly BlocksWorldPreset[] = [
  {
    id: "simple-build",
    name: "Build Tower C on B on A",
    description:
      "Start with A, B, and C resting side by side on the table; Goal Stack Planning stacks B on A and C on B using PICKUP and STACK.",
    blocks: ["A", "B", "C"],
    initial: [
      "ONTABLE(A)",
      "ONTABLE(B)",
      "ONTABLE(C)",
      "CLEAR(A)",
      "CLEAR(B)",
      "CLEAR(C)",
      "ARMEMPTY",
    ],
    goal: ["ON(B,A)", "ON(C,B)"],
  },
  {
    id: "unstack-and-rebuild",
    name: "Unstack & Swap (A on B -> B on A)",
    description:
      "Block A starts on top of B; Goal Stack Planning must first UNSTACK(A,B) and PUTDOWN(A) to free B before stacking B onto A.",
    blocks: ["A", "B", "C"],
    initial: [
      "ON(A,B)",
      "ONTABLE(B)",
      "ONTABLE(C)",
      "CLEAR(A)",
      "CLEAR(C)",
      "ARMEMPTY",
    ],
    goal: ["ON(B,A)", "ONTABLE(C)"],
  },
];

export function getBlocksWorldPresetById(id: string): BlocksWorldPreset {
  return BLOCKS_WORLD_PRESETS.find((p) => p.id === id) ?? BLOCKS_WORLD_PRESETS[0];
}

export function formatAction(action: BlocksAction): string {
  return action.b ? `${action.name}(${action.a},${action.b})` : `${action.name}(${action.a})`;
}

export function getActionSpec(action: BlocksAction): {
  pre: string[];
  add: string[];
  del: string[];
} {
  if (action.name === "STACK" && action.b) {
    return {
      pre: [`HOLDING(${action.a})`, `CLEAR(${action.b})`],
      add: [`ON(${action.a},${action.b})`, `CLEAR(${action.a})`, "ARMEMPTY"],
      del: [`HOLDING(${action.a})`, `CLEAR(${action.b})`],
    };
  }
  if (action.name === "UNSTACK" && action.b) {
    return {
      pre: [`ON(${action.a},${action.b})`, `CLEAR(${action.a})`, "ARMEMPTY"],
      add: [`HOLDING(${action.a})`, `CLEAR(${action.b})`],
      del: [`ON(${action.a},${action.b})`, `CLEAR(${action.a})`, "ARMEMPTY"],
    };
  }
  if (action.name === "PICKUP") {
    return {
      pre: [`ONTABLE(${action.a})`, `CLEAR(${action.a})`, "ARMEMPTY"],
      add: [`HOLDING(${action.a})`],
      del: [`ONTABLE(${action.a})`, `CLEAR(${action.a})`, "ARMEMPTY"],
    };
  }
  return {
    pre: [`HOLDING(${action.a})`],
    add: [`ONTABLE(${action.a})`, `CLEAR(${action.a})`, "ARMEMPTY"],
    del: [`HOLDING(${action.a})`],
  };
}

/**
 * Independent STRIPS execution verifier: simulates every action's precondition,
 * delete list, and add list from `initial` and checks that `goal` holds.
 */
export function verifyBlocksWorldPlan(
  initial: readonly string[],
  actions: readonly BlocksAction[],
  goal: readonly string[],
): { valid: boolean; reason?: string; finalState: string[] } {
  const state = new Set(initial);
  for (const action of actions) {
    const spec = getActionSpec(action);
    for (const p of spec.pre) {
      if (!state.has(p)) {
        return {
          valid: false,
          reason: `Action ${formatAction(action)} failed precondition ${p}`,
          finalState: [...state].sort(),
        };
      }
    }
    for (const d of spec.del) state.delete(d);
    for (const a of spec.add) state.add(a);
  }
  for (const g of goal) {
    if (!state.has(g)) {
      return {
        valid: false,
        reason: `Goal literal ${g} not satisfied at end of plan`,
        finalState: [...state].sort(),
      };
    }
  }
  return { valid: true, finalState: [...state].sort() };
}

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function goalStackPlanning(world, goals):" },
  { lineNumber: 2, text: "push conjunctive goal & each subgoal onto stack", indent: 1 },
  { lineNumber: 3, text: "while stack not empty:", indent: 1 },
  { lineNumber: 4, text: "top = peek(stack)", indent: 2 },
  { lineNumber: 5, text: "if top is satisfied literal: pop", indent: 2 },
  { lineNumber: 6, text: "if top is action & preconditions hold: execute & append to plan", indent: 2 },
  { lineNumber: 7, text: "if top is unsatisfied literal: push operator + its preconditions", indent: 2 },
  { lineNumber: 8, text: "return emitted plan", indent: 1 },
];

const PYTHON_TEMPLATE = `def apply_strips_action(world_state, pre, add_list, del_list):
    """Apply a STRIPS operator if all preconditions currently hold."""
    if not all(p in world_state for p in pre):
        raise ValueError("Precondition not satisfied")
    world_state = (world_state - set(del_list)) | set(add_list)
    return world_state
`;

const METADATA: PlanningMetadata = {
  id: "smps-planning-goal-stack",
  slug: "goal-stack-planning",
  name: "Goal Stack Planning",
  track: "smps",
  tagline: "Solve Blocks World goals backwards using a LIFO stack of literals and STRIPS actions.",
  dataStructure: "LIFO Goal Stack + set of world-state predicates",
  everyday: {
    summary:
      "Write down the final arrangement you want on a stack of sticky notes. If a goal is already true, cross it off. If not, stack the robot action needed — plus anything you must prepare first (like clearing the top of a block) — directly above it.",
    analogy:
      "To paint a shelf, first write 'paint shelf', then realize you must 'clear books' on top, so put 'clear books' on top of your to-do stack first.",
  },
  exam: {
    formalDefinition:
      "Classic STRIPS backward-chaining planner maintaining a LIFO stack of goal conjunctions, literals, and operators (STACK, UNSTACK, PICKUP, PUTDOWN). Satisfied literals pop; unsatisfied literals push an achieving operator and its preconditions.",
    properties: [
      "Explicitly separates preconditions, ADD lists, and DELETE lists.",
      "Compact linear planning on independent subgoals.",
      "Can produce suboptimal plans or loop on interacting goals (famous Sussman Anomaly) without non-linear planning.",
    ],
    commonMistakes: [
      "Applying DELETE after ADD (which accidentally erases newly added predicates!).",
      "Forgetting to re-check the full conjunctive goal at the bottom of the stack.",
    ],
    applications: [
      "Robotic manipulation planning and teaching STRIPS precondition-effect semantics.",
    ],
  },
  complexity: {
    best: "O(|plan| * |predicates|)",
    average: "Problem-dependent",
    worst: "May loop / backtrack on interacting subgoals",
    space: "O(|stack| + |predicates|)",
    assumptions: "3-block STRIPS Blocks World with standard four operators.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Complete for decomposable goals with cycle guard; Sussman Anomaly exposes non-linear ordering limits.",
  },
  optimality: {
    value: false,
    assumptions: "Does not guarantee shortest possible action sequence.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Stacking B onto A",
    inputLabel: "Goal: ON(B,A) from table",
    summary:
      "ON(B,A) pushes STACK(B,A) and precondition HOLDING(B), which pushes PICKUP(B), yielding PICKUP(B) -> STACK(B,A).",
    finalAnswer: "Verified STRIPS plan reaches every goal literal.",
  },
  practiceQuestions: [
    {
      id: "gsp-q1",
      prompt: "When executing a STRIPS action, in what order must the DELETE and ADD lists be applied?",
      options: [
        {
          label: "Remove DELETE list facts first, then insert ADD list facts.",
          explanation:
            "Correct. Applying DELETE before ADD ensures a newly established fact is never accidentally removed.",
        },
        {
          label: "Always apply ADD before DELETE.",
          explanation:
            "Incorrect. Adding first can erase a fact if it also appears in the delete set.",
        },
        {
          label: "Clear the entire world state before every action.",
          explanation:
            "Incorrect. STRIPS preserves all unaffected facts (the frame assumption).",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function parseActionToken(token: string): BlocksAction | null {
  const m = /^ACTION:(STACK|UNSTACK|PICKUP|PUTDOWN)\(([A-Z])(?:,([A-Z]))?\)$/.exec(token);
  if (!m) return null;
  return {
    name: m[1] as BlocksAction["name"],
    a: m[2],
    b: m[3],
  };
}

function actionToken(action: BlocksAction): string {
  return `ACTION:${formatAction(action)}`;
}

function chooseAchiever(literal: string, world: Set<string>): BlocksAction | null {
  let m = /^ON\(([A-Z]),([A-Z])\)$/.exec(literal);
  if (m) return { name: "STACK", a: m[1], b: m[2] };

  m = /^ONTABLE\(([A-Z])\)$/.exec(literal);
  if (m) return { name: "PUTDOWN", a: m[1] };

  m = /^HOLDING\(([A-Z])\)$/.exec(literal);
  if (m) {
    const x = m[1];
    for (const fact of world) {
      const onMatch = new RegExp(`^ON\\(${x},([A-Z])\\)$`).exec(fact);
      if (onMatch) return { name: "UNSTACK", a: x, b: onMatch[1] };
    }
    return { name: "PICKUP", a: x };
  }

  m = /^CLEAR\(([A-Z])\)$/.exec(literal);
  if (m) {
    const x = m[1];
    for (const fact of world) {
      const aboveMatch = new RegExp(`^ON\\(([A-Z]),${x}\\)$`).exec(fact);
      if (aboveMatch) return { name: "UNSTACK", a: aboveMatch[1], b: x };
    }
  }

  if (literal === "ARMEMPTY") {
    for (const fact of world) {
      const holdMatch = /^HOLDING\(([A-Z])\)$/.exec(fact);
      if (holdMatch) return { name: "PUTDOWN", a: holdMatch[1] };
    }
  }

  return null;
}

function runGoalStackPlanning(preset: Readonly<BlocksWorldPreset>) {
  const trace = createTraceBuilder<BlocksWorldPreset, GoalStackState, GoalStackResult>(
    METADATA.id,
    preset,
  );
  const world = new Set(preset.initial);
  const stack: string[] = [];
  const plan: BlocksAction[] = [];

  // Push conjunctive goal marker first, then subgoals in reverse so goal[0] is on top.
  const conjMarker = `CONJ:${preset.goal.join(" & ")}`;
  stack.push(conjMarker);
  for (let i = preset.goal.length - 1; i >= 0; i -= 1) {
    stack.push(preset.goal[i]);
  }

  const snap = (
    activeItem: string | null,
    note: string,
    outcome: "running" | "solved" | "step_limit",
  ): GoalStackState => ({
    stack: [...stack],
    worldState: [...world].sort(),
    plan: [...plan],
    activeItem,
    note,
    outcome,
  });

  trace.record({
    kind: "init",
    label: `Push goal [${preset.goal.join(" & ")}]`,
    state: snap(stack[stack.length - 1] ?? null, "Initial stack prepared", "running"),
    explanation: {
      everyday: `Put our goal (${preset.goal.join(" and ")}) onto the to-do stack and inspect the top item.`,
      exam: `Initialize LIFO stack with ${conjMarker} and individual goal literals.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "frontier"],
  });

  const maxSteps = 40;
  let step = 0;

  while (stack.length > 0 && step < maxSteps) {
    step += 1;
    const top = stack[stack.length - 1];

    if (top.startsWith("CONJ:")) {
      const literals = top
        .slice(5)
        .split(" & ")
        .filter((s) => s.length > 0);
      const missing = literals.filter((lit) => !world.has(lit));
      if (missing.length === 0) {
        stack.pop();
        trace.record({
          kind: "update",
          label: "Conjunction satisfied — pop",
          state: snap(top, "All conjunction literals hold", "running"),
          explanation: {
            everyday: "Every item in this group is now true, so cross off the group note!",
            exam: `Conjunction ${literals.join(" & ")} holds in world state; pop.`,
          },
          pseudocodeLine: 5,
          highlights: ["success"],
        });
      } else {
        for (let i = missing.length - 1; i >= 0; i -= 1) {
          stack.push(missing[i]);
        }
        trace.record({
          kind: "enqueue",
          label: `Re-push unmet goal(s): ${missing.join(", ")}`,
          state: snap(top, `Missing ${missing.join(", ")}`, "running"),
          explanation: {
            everyday: `Still missing ${missing.join(", ")} — push them back on top to fix.`,
            exam: `Unsatisfied conjuncts [${missing.join(", ")}] pushed onto stack.`,
          },
          pseudocodeLine: 7,
          highlights: ["frontier"],
        });
      }
      continue;
    }

    const parsedAction = parseActionToken(top);
    if (parsedAction) {
      const spec = getActionSpec(parsedAction);
      const missingPre = spec.pre.filter((p) => !world.has(p));
      if (missingPre.length > 0) {
        // Re-push missing preconditions above this action so STRIPS preconditions always hold.
        for (let i = missingPre.length - 1; i >= 0; i -= 1) {
          stack.push(missingPre[i]);
        }
        trace.record({
          kind: "enqueue",
          label: `Wait for preconditions of ${formatAction(parsedAction)}`,
          state: snap(
            formatAction(parsedAction),
            `Missing ${missingPre.join(", ")}`,
            "running",
          ),
          explanation: {
            everyday: `Before doing ${formatAction(parsedAction)}, first make sure ${missingPre.join(" and ")} are true!`,
            exam: `Operator ${formatAction(parsedAction)} blocked on preconditions [${missingPre.join(", ")}]; pushed above action.`,
          },
          pseudocodeLine: 7,
          highlights: ["frontier", "conflict"],
        });
        continue;
      }
      stack.pop();
      for (const d of spec.del) world.delete(d);
      for (const a of spec.add) world.add(a);
      plan.push(parsedAction);

      trace.record({
        kind: "assign",
        label: `Execute ${formatAction(parsedAction)}`,
        state: snap(formatAction(parsedAction), `ADD ${spec.add.join(", ")}`, "running"),
        explanation: {
          everyday: `Robot performs ${formatAction(parsedAction)}! World facts update right away.`,
          exam: `Executed ${formatAction(parsedAction)}: DEL={${spec.del.join(", ")}}, ADD={${spec.add.join(", ")}}.`,
        },
        pseudocodeLine: 6,
        highlights: ["path", "success"],
      });
      continue;
    }

    if (world.has(top)) {
      stack.pop();
      trace.record({
        kind: "visit",
        label: `Satisfied ${top} — pop`,
        state: snap(top, `${top} already holds`, "running"),
        explanation: {
          everyday: `${top} is already true in the room, so pop it off the stack.`,
          exam: `Literal ${top} ∈ worldState; pop.`,
        },
        pseudocodeLine: 5,
        highlights: ["visited"],
      });
      continue;
    }

    const achiever = chooseAchiever(top, world);
    if (!achiever) {
      break;
    }
    const spec = getActionSpec(achiever);
    stack.push(actionToken(achiever));
    for (let i = spec.pre.length - 1; i >= 0; i -= 1) {
      if (!world.has(spec.pre[i])) {
        stack.push(spec.pre[i]);
      }
    }

    trace.record({
      kind: "enqueue",
      label: `Need ${top} -> push ${formatAction(achiever)}`,
      state: snap(top, `Pushed ${formatAction(achiever)} + unmet preconditions`, "running"),
      explanation: {
        everyday: `To make ${top} true, queue action ${formatAction(achiever)} along with anything it needs first.`,
        exam: `Unsatisfied literal ${top}: push ${formatAction(achiever)} and missing preconditions [${spec.pre.filter((p) => !world.has(p)).join(", ")}].`,
      },
      pseudocodeLine: 7,
      highlights: ["frontier", "current"],
    });
  }

  const solved = preset.goal.every((g) => world.has(g));
  trace.record({
    kind: "complete",
    label: solved
      ? `Plan complete (${plan.length} actions)`
      : "Stopped at step limit",
    state: snap(null, solved ? "All goal facts achieved" : "Step limit reached", solved ? "solved" : "step_limit"),
    explanation: {
      everyday: solved
        ? `Done! The robot reaches the target layout in ${plan.length} moves: ${plan.map(formatAction).join(" -> ")}.`
        : "Reached step guard before satisfying every goal literal.",
      exam: `Goal Stack Planning ${solved ? "SOLVED" : "HALTED"}: plan=[${plan.map(formatAction).join(", ")}].`,
    },
    pseudocodeLine: 8,
    highlights: solved ? ["path", "success"] : ["failure"],
    isComplete: true,
  });

  return trace.finish({
    solved,
    plan,
    finalWorldState: [...world].sort(),
    steps: step,
  });
}

export const goalStackPlanningDefinition: AlgorithmDefinition<
  BlocksWorldPreset,
  GoalStackState,
  GoalStackResult,
  PlanningMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runGoalStackPlanning,
};
