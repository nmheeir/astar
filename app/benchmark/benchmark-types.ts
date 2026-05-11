export type PathfindingMetrics = {
  executionTimeMs: number;
  visitedNodes: number;
  pathLength: number;
  totalCost: number;
  maxOpenSetSize: number;
  recalculationCount: number;
};

export type BenchmarkState = {
  latest: PathfindingMetrics | null;
  history: PathfindingMetrics[];
};
