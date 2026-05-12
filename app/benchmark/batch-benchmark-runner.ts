import type {
  AlgorithmBatchSummary,
  BenchmarkBatchComparison,
  BenchmarkBatchConfig,
  BenchmarkBatchProgress,
  BenchmarkBatchResult,
  BenchmarkBatchRun,
  BenchmarkMetricStats,
  PathfindingMetrics,
} from './benchmark-types';
import { findNpcPath } from '../pathfinding/a-star';
import { createRandomMap } from '../simulation/random-map';
import { terrainToWeightGrid } from '../world/grid-utils';

const DEFAULT_WARMUP_ITERATIONS = 5;

type RunBatchOptions = {
  onProgress?: (progress: BenchmarkBatchProgress) => void;
  isCancelled?: () => boolean;
  progressIntervalMs?: number;
};

export class BenchmarkCancelledError extends Error {
  constructor() {
    super('Benchmark cancelled');
    this.name = 'BenchmarkCancelledError';
  }
}

export function runBenchmarkBatch(
  rawConfig: BenchmarkBatchConfig,
  options: RunBatchOptions = {}
): BenchmarkBatchResult {
  const config = normalizeBatchConfig(rawConfig);
  const startedAt = new Date().toISOString();
  const startedMs = performance.now();
  const warmupIterations = Math.min(DEFAULT_WARMUP_ITERATIONS, Math.max(1, config.iterations));
  let lastProgressAt = 0;

  for (let i = 0; i < warmupIterations; i++) {
    throwIfCancelled(options);
    runPairedBenchmark(config, `warmup:${config.seed}:${i}`, -1);
  }

  const runs: BenchmarkBatchRun[] = [];

  for (let i = 0; i < config.iterations; i++) {
    throwIfCancelled(options);
    runs.push(runPairedBenchmark(config, `${config.seed}:${i}`, i + 1));

    const now = performance.now();
    const shouldReport =
      i === config.iterations - 1 ||
      now - lastProgressAt >= (options.progressIntervalMs ?? 100) ||
      ((i + 1) * 100) % config.iterations === 0;

    if (shouldReport) {
      options.onProgress?.({
        completed: i + 1,
        total: config.iterations,
        percent: ((i + 1) / config.iterations) * 100,
        phase: 'running',
      });
      lastProgressAt = now;
    }
  }

  const astar = summarizeAlgorithm(
    'astar',
    runs.map((run) => run.astar),
    runs.map((run) => run.astarStatus)
  );
  const dijkstra = summarizeAlgorithm(
    'dijkstra',
    runs.map((run) => run.dijkstra),
    runs.map((run) => run.dijkstraStatus)
  );

  return {
    config,
    startedAt,
    completedAt: new Date().toISOString(),
    durationMs: performance.now() - startedMs,
    astar,
    dijkstra,
    comparison: compareBatchResults(astar, dijkstra, runs),
    runs,
  };
}

export async function runBenchmarkBatchAsync(
  rawConfig: BenchmarkBatchConfig,
  options: RunBatchOptions = {}
): Promise<BenchmarkBatchResult> {
  const config = normalizeBatchConfig(rawConfig);
  const startedAt = new Date().toISOString();
  const startedMs = performance.now();
  const warmupIterations = Math.min(DEFAULT_WARMUP_ITERATIONS, Math.max(1, config.iterations));
  let lastProgressAt = 0;

  for (let i = 0; i < warmupIterations; i++) {
    throwIfCancelled(options);
    runPairedBenchmark(config, `warmup:${config.seed}:${i}`, -1);
    await yieldToEventLoop();
  }

  const runs: BenchmarkBatchRun[] = [];

  for (let i = 0; i < config.iterations; i++) {
    throwIfCancelled(options);
    runs.push(runPairedBenchmark(config, `${config.seed}:${i}`, i + 1));

    const now = performance.now();
    const shouldReport =
      i === config.iterations - 1 ||
      now - lastProgressAt >= (options.progressIntervalMs ?? 100) ||
      ((i + 1) * 100) % config.iterations === 0;

    if (shouldReport) {
      options.onProgress?.({
        completed: i + 1,
        total: config.iterations,
        percent: ((i + 1) / config.iterations) * 100,
        phase: 'running',
      });
      lastProgressAt = now;
      await yieldToEventLoop();
    }
  }

  const astar = summarizeAlgorithm(
    'astar',
    runs.map((run) => run.astar),
    runs.map((run) => run.astarStatus)
  );
  const dijkstra = summarizeAlgorithm(
    'dijkstra',
    runs.map((run) => run.dijkstra),
    runs.map((run) => run.dijkstraStatus)
  );

  return {
    config,
    startedAt,
    completedAt: new Date().toISOString(),
    durationMs: performance.now() - startedMs,
    astar,
    dijkstra,
    comparison: compareBatchResults(astar, dijkstra, runs),
    runs,
  };
}

export function normalizeBatchConfig(config: BenchmarkBatchConfig): BenchmarkBatchConfig {
  return {
    ...config,
    iterations: clampInteger(config.iterations, 1, 10000),
    rows: clampInteger(config.rows, 2, 80),
    cols: clampInteger(config.cols, 2, 80),
    seed: config.seed.trim() || 'astar-benchmark',
  };
}

export function summarizeMetric(values: number[]): BenchmarkMetricStats {
  if (values.length === 0) {
    return { avg: 0, min: 0, max: 0, p50: 0, p95: 0 };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const total = sorted.reduce((sum, value) => sum + value, 0);

  return {
    avg: total / sorted.length,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    p50: percentile(sorted, 0.5),
    p95: percentile(sorted, 0.95),
  };
}

function runPairedBenchmark(
  config: BenchmarkBatchConfig,
  mapSeed: string,
  iteration: number
): BenchmarkBatchRun {
  const randomMap = createRandomMap(config.rows, config.cols, { seed: mapSeed });
  const request = {
    grid: terrainToWeightGrid(randomMap.world),
    start: randomMap.npcSpawn,
    target: randomMap.target,
    heuristicName: config.heuristicName,
    diagonal: config.diagonal,
    recalculationCount: 0,
  };
  const astar = findNpcPath({
    ...request,
    weights: { ...config.weights, name: config.weights.name || 'A*' },
  });
  const dijkstra = findNpcPath({
    ...request,
    weights: { name: 'Dijkstra', gWeight: 1, hWeight: 0 },
  });

  return {
    iteration,
    mapSeed,
    astar: astar.metrics,
    dijkstra: dijkstra.metrics,
    astarStatus: astar.status,
    dijkstraStatus: dijkstra.status,
  };
}

function summarizeAlgorithm(
  algorithm: AlgorithmBatchSummary['algorithm'],
  metricsList: Array<PathfindingMetrics | null>,
  statuses: BenchmarkBatchRun['astarStatus'][]
): AlgorithmBatchSummary {
  const metrics = metricsList.filter((item): item is PathfindingMetrics => item !== null);
  const foundRuns = statuses.filter((status) => status === 'found').length;

  return {
    algorithm,
    runs: metricsList.length,
    successRate: metricsList.length === 0 ? 0 : foundRuns / metricsList.length,
    executionTimeMs: summarizeMetric(metrics.map((item) => item.executionTimeMs)),
    visitedNodes: summarizeMetric(metrics.map((item) => item.visitedNodes)),
    maxOpenSetSize: summarizeMetric(metrics.map((item) => item.maxOpenSetSize)),
    pathLength: summarizeMetric(metrics.map((item) => item.pathLength)),
    totalCost: summarizeMetric(metrics.map((item) => item.totalCost)),
    estimatedMemoryBytes: summarizeMetric(metrics.map((item) => item.estimatedMemoryBytes)),
  };
}

function compareBatchResults(
  astar: AlgorithmBatchSummary,
  dijkstra: AlgorithmBatchSummary,
  runs: BenchmarkBatchRun[]
): BenchmarkBatchComparison {
  const speedup = ratio(dijkstra.executionTimeMs.avg, astar.executionTimeMs.avg);
  const visitedReductionPercent = reductionPercent(
    dijkstra.visitedNodes.avg,
    astar.visitedNodes.avg
  );
  const memoryReductionPercent = reductionPercent(
    dijkstra.estimatedMemoryBytes.avg,
    astar.estimatedMemoryBytes.avg
  );
  const comparableRuns = runs.filter((run) => run.astar && run.dijkstra);
  const optimalRuns = comparableRuns.filter(
    (run) => run.astar && run.dijkstra && run.astar.totalCost <= run.dijkstra.totalCost + 1e-9
  );

  return {
    speedup,
    visitedReductionPercent,
    memoryReductionPercent,
    optimalityRate: comparableRuns.length === 0 ? 0 : optimalRuns.length / comparableRuns.length,
    winner: pickBatchWinner(astar, dijkstra),
  };
}

function pickBatchWinner(
  astar: AlgorithmBatchSummary,
  dijkstra: AlgorithmBatchSummary
): BenchmarkBatchComparison['winner'] {
  if (astar.visitedNodes.avg < dijkstra.visitedNodes.avg) {
    return 'astar';
  }
  if (dijkstra.visitedNodes.avg < astar.visitedNodes.avg) {
    return 'dijkstra';
  }
  if (astar.executionTimeMs.avg < dijkstra.executionTimeMs.avg) {
    return 'astar';
  }
  if (dijkstra.executionTimeMs.avg < astar.executionTimeMs.avg) {
    return 'dijkstra';
  }
  return 'tie';
}

function percentile(sortedValues: number[], quantile: number): number {
  const index = Math.ceil(sortedValues.length * quantile) - 1;
  return sortedValues[Math.max(0, Math.min(sortedValues.length - 1, index))];
}

function ratio(numerator: number, denominator: number): number {
  return denominator === 0 ? 0 : numerator / denominator;
}

function reductionPercent(baseline: number, value: number): number {
  return baseline === 0 ? 0 : ((baseline - value) / baseline) * 100;
}

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

function throwIfCancelled(options: RunBatchOptions): void {
  if (options.isCancelled?.()) {
    throw new BenchmarkCancelledError();
  }
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
