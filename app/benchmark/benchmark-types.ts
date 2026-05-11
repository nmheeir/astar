export type PathfindingMetrics = {
  executionTimeMs: number;
  visitedNodes: number;
  pathLength: number;
  totalCost: number;
  maxOpenSetSize: number;
  recalculationCount: number;
  estimatedMemoryBytes: number;
  closedSetSize: number;
};

export type AlgorithmId = 'astar' | 'dijkstra';

export type AlgorithmBenchmarkResult = {
  algorithm: AlgorithmId;
  metrics: PathfindingMetrics;
};

export type BenchmarkComparison = {
  astar: AlgorithmBenchmarkResult | null;
  dijkstra: AlgorithmBenchmarkResult | null;
  winner: AlgorithmId | 'tie' | null;
};

export type BenchmarkState = {
  latest: PathfindingMetrics | null;
  history: PathfindingMetrics[];
  comparison: BenchmarkComparison | null;
};
