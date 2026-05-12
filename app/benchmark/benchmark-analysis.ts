import type { BenchmarkBatchResult, BenchmarkBatchRun } from '~/benchmark/benchmark-types';

export type BenchmarkRunAnalysis = {
  iteration: number;
  mapSeed: string;
  isOptimal: boolean;
  speedup: number;
  visitedReductionPercent: number;
  memoryReductionPercent: number;
  costDelta: number;
  costDeltaPercent: number;
  astarRuntimeMs: number;
  dijkstraRuntimeMs: number;
  astarVisitedNodes: number;
  dijkstraVisitedNodes: number;
  astarTotalCost: number;
  dijkstraTotalCost: number;
};

export type BenchmarkAnalysis = {
  result: BenchmarkBatchResult;
  runs: BenchmarkRunAnalysis[];
  optimalCount: number;
  nonOptimalCount: number;
  medianSpeedup: number;
  p95Speedup: number;
  worstCostPenaltyPercent: number;
  outlierRuns: BenchmarkRunAnalysis[];
};

export function createBenchmarkAnalysis(result: BenchmarkBatchResult): BenchmarkAnalysis {
  const runs = result.runs.map(createRunAnalysis).filter((run) => run !== null);
  const optimalCount = runs.filter((run) => run.isOptimal).length;
  const nonOptimalCount = runs.length - optimalCount;
  const speedups = runs.map((run) => run.speedup).sort((a, b) => a - b);
  const worstCostPenaltyPercent = Math.max(0, ...runs.map((run) => run.costDeltaPercent));

  return {
    result,
    runs,
    optimalCount,
    nonOptimalCount,
    medianSpeedup: percentile(speedups, 0.5),
    p95Speedup: percentile(speedups, 0.95),
    worstCostPenaltyPercent,
    outlierRuns: pickOutlierRuns(runs, 10),
  };
}

export function createRunAnalysis(run: BenchmarkBatchRun): BenchmarkRunAnalysis | null {
  if (!run.astar || !run.dijkstra) {
    return null;
  }

  const costDelta = run.astar.totalCost - run.dijkstra.totalCost;

  return {
    iteration: run.iteration,
    mapSeed: run.mapSeed,
    isOptimal: costDelta <= 1e-9,
    speedup: safeRatio(run.dijkstra.executionTimeMs, run.astar.executionTimeMs),
    visitedReductionPercent: reductionPercent(run.dijkstra.visitedNodes, run.astar.visitedNodes),
    memoryReductionPercent: reductionPercent(
      run.dijkstra.estimatedMemoryBytes,
      run.astar.estimatedMemoryBytes
    ),
    costDelta,
    costDeltaPercent: percentOf(costDelta, run.dijkstra.totalCost),
    astarRuntimeMs: run.astar.executionTimeMs,
    dijkstraRuntimeMs: run.dijkstra.executionTimeMs,
    astarVisitedNodes: run.astar.visitedNodes,
    dijkstraVisitedNodes: run.dijkstra.visitedNodes,
    astarTotalCost: run.astar.totalCost,
    dijkstraTotalCost: run.dijkstra.totalCost,
  };
}

function pickOutlierRuns(runs: BenchmarkRunAnalysis[], limit: number): BenchmarkRunAnalysis[] {
  return [...runs]
    .sort((a, b) => {
      const aPenalty = Math.max(0, a.costDeltaPercent);
      const bPenalty = Math.max(0, b.costDeltaPercent);

      if (bPenalty !== aPenalty) {
        return bPenalty - aPenalty;
      }
      return b.speedup - a.speedup;
    })
    .slice(0, limit);
}

function safeRatio(numerator: number, denominator: number): number {
  return denominator === 0 ? 0 : numerator / denominator;
}

function reductionPercent(baseline: number, value: number): number {
  return baseline === 0 ? 0 : ((baseline - value) / baseline) * 100;
}

function percentOf(value: number, baseline: number): number {
  return baseline === 0 ? 0 : (value / baseline) * 100;
}

function percentile(sortedValues: number[], quantile: number): number {
  if (sortedValues.length === 0) {
    return 0;
  }

  const index = Math.ceil(sortedValues.length * quantile) - 1;
  return sortedValues[Math.max(0, Math.min(sortedValues.length - 1, index))];
}
