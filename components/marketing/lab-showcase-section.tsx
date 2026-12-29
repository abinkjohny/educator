import { Badge } from "@/components/ui/badge";

const LAB_PREVIEW = [
  {
    title: "Path Search Race",
    milestone: "M6",
    detail:
      "Compare BFS, DFS, DB-DFS, DFID, Dijkstra, Greedy Best-First, A*, Weighted A*, and IDA* on editable grids with OPEN, CLOSED, and path counts.",
  },
  {
    title: "TSP & Local Search",
    milestone: "M7",
    detail:
      "Experiment with Nearest Neighbor, 2-Opt, Simulated Annealing, Genetic Algorithm (OX), Ant Colony Optimization, Hill Climbing, and Tabu Search.",
  },
  {
    title: "Adversarial, Planning & CSP",
    milestone: "M8",
    detail:
      "Inspect Minimax, Alpha-Beta pruning cuts, AO* AND-OR graphs, Blocks World goal stacks, and Map Coloring with Forward Checking and MRV.",
  },
  {
    title: "Sandboxed Shell Missions",
    milestone: "M9",
    detail:
      "Compose safe virtual commands with pipes and redirection inside a strict parser allowlist — never touching the host operating system.",
  },
] as const;

const STATE_LEGEND = [
  { label: "OPEN", cue: "Dashed border", cls: "ed-viz-pattern-frontier border-2 border-[var(--ed-viz-frontier-border)] bg-[var(--ed-viz-frontier-bg)] text-[var(--ed-viz-frontier-fg)]" },
  { label: "CLOSED", cue: "Dot-grid tint", cls: "ed-viz-pattern-visited border border-[var(--ed-viz-visited-border)] bg-[var(--ed-viz-visited-bg)] text-[var(--ed-viz-visited-fg)]" },
  { label: "CUR", cue: "Bold outline", cls: "border-2 border-[var(--ed-viz-current-border)] bg-[var(--ed-viz-current-bg)] text-[var(--ed-viz-current-fg)]" },
  { label: "PATH", cue: "Solid double", cls: "border-2 border-[var(--ed-viz-path-border)] bg-[var(--ed-viz-path-bg)] text-[var(--ed-viz-path-fg)]" },
  { label: "WALL", cue: "Diagonal hatch", cls: "ed-viz-pattern-wall border border-[var(--ed-viz-wall-border)] bg-[var(--ed-viz-wall-bg)] text-[var(--ed-viz-wall-fg)]" },
  { label: "CONFLICT", cue: "Cross-hatch !", cls: "ed-viz-pattern-conflict border-2 border-[var(--ed-viz-conflict-border)] bg-[var(--ed-viz-conflict-bg)] text-[var(--ed-viz-conflict-fg)]" },
] as const;

export function LabShowcaseSection() {
  return (
    <section id="labs" className="border-b border-border bg-surface py-16 sm:py-20">
      <div className="w-full space-y-10 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-text">
            Interactive Laboratories
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Every visual state has one consistent meaning
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Consistent semantic tokens paired with text labels, borders, and
            patterns ensure colour is never the only carrier of meaning across
            labs.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STATE_LEGEND.map((item) => (
            <div key={item.label} className={`rounded-lg p-2.5 text-center ${item.cls}`}>
              <div className="font-mono text-xs font-semibold">{item.label}</div>
              <div className="text-[11px] opacity-90">{item.cue}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {LAB_PREVIEW.map((lab) => (
            <div
              key={lab.title}
              className="rounded-xl border border-border bg-background p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-foreground">
                  {lab.title}
                </h3>
                <Badge variant="neutral">{lab.milestone}</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted">{lab.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
