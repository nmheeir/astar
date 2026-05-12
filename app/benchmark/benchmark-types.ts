import type { HeuristicName } from '~/pathfinding/heuristics';
import type { DiagonalConfig, Weights } from '~/types/pathfinding';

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

export type BenchmarkBatchConfig = {
  iterations: number;
  rows: number;
  cols: number;
  seed: string;
  heuristicName: HeuristicName;
  diagonal: DiagonalConfig;
  weights: Weights;
};

export type BenchmarkMetricStats = {
  avg: number;
  min: number;
  max: number;
  p50: number;
  p95: number;
};

export type AlgorithmBatchSummary = {
  algorithm: AlgorithmId;
  runs: number;
  successRate: number;
  executionTimeMs: BenchmarkMetricStats;
  visitedNodes: BenchmarkMetricStats;
  maxOpenSetSize: BenchmarkMetricStats;
  pathLength: BenchmarkMetricStats;
  totalCost: BenchmarkMetricStats;
  estimatedMemoryBytes: BenchmarkMetricStats;
};

export type BenchmarkBatchRun = {
  iteration: number;
  mapSeed: string;
  astar: PathfindingMetrics | null;
  dijkstra: PathfindingMetrics | null;
  astarStatus: 'found' | 'fallback' | 'not_found' | 'invalid_request';
  dijkstraStatus: 'found' | 'fallback' | 'not_found' | 'invalid_request';
};

export type BenchmarkBatchComparison = {
  speedup: number;
  visitedReductionPercent: number;
  memoryReductionPercent: number;
  optimalityRate: number;
  winner: AlgorithmId | 'tie' | null;
};

export type BenchmarkBatchResult = {
  config: BenchmarkBatchConfig;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  astar: AlgorithmBatchSummary;
  dijkstra: AlgorithmBatchSummary;
  comparison: BenchmarkBatchComparison;
  runs: BenchmarkBatchRun[];
};

export type BenchmarkBatchProgress = {
  completed: number;
  total: number;
  percent: number;
  phase: 'warmup' | 'running';
};

export type BenchmarkWorkerRequest =
  | { type: 'start'; config: BenchmarkBatchConfig }
  | { type: 'cancel' };

export type BenchmarkWorkerResponse =
  | { type: 'progress'; progress: BenchmarkBatchProgress }
  | { type: 'complete'; result: BenchmarkBatchResult }
  | { type: 'cancelled' }
  | { type: 'error'; message: string };
