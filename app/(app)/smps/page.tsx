import { TrackPlaceholder } from "@/components/shell/track-placeholder";

export default function SmpsPage() {
  return (
    <TrackPlaceholder
      title="AI: SMPS Laboratories"
      milestone="M6–M8"
      issueNumber={34}
      summary="State-space path search, combinatorial optimization, adversarial game trees, planning, and constraint satisfaction labs."
      plannedTopics={[
        "Path Search: BFS, DFS, DB-DFS, DFID, Dijkstra, Greedy, A*, wA*, IDA*",
        "TSP Arena: NN, 2-Opt, SA, GA (OX), ACO",
        "Local Search: Hill Climbing, Random-Restart, SA, Tabu",
        "Adversarial: Minimax & Alpha-Beta Pruning",
        "Planning: AO* AND-OR graphs & Goal Stack (Blocks World)",
        "CSP Map Coloring: Backtracking, Forward Checking & MRV",
      ]}
      everydayNote="Watch search agents explore maps, dodge dead ends, and shorten delivery loops visually."
      examNote="OPEN/CLOSED frontiers, admissibility vs consistency, deterministic seeded comparisons, pruning cuts, and domain reductions."
    />
  );
}
