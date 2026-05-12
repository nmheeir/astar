import { describe, expect, it } from 'vitest';
import {
  createPathfindingMetrics,
  NODE_ESTIMATE_BYTES,
  POS_ESTIMATE_BYTES,
} from '~/benchmark/benchmark-runner';
import {
  BenchmarkCancelledError,
  runBenchmarkBatch,
  runBenchmarkBatchAsync,
  summarizeMetric,
} from '~/benchmark/batch-benchmark-runner';
import { runBenchmarkComparison } from '~/pathfinding/a-star';
import { aStar } from '~/services/aStar';
import { createRandomMap } from '~/simulation/random-map';
import { manhattan } from '~/utils/heuristics';
import { terrainToWeightGrid } from '~/world/grid-utils';

describe('benchmark metrics', () => {
  it('reflects the underlying A* debug data', () => {
    const result = aStar(
      [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      [0, 0],
      [2, 2],
      manhattan,
      { allowed: false },
      { name: 'A*', gWeight: 1, hWeight: 1 }
    );

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    const metrics = createPathfindingMetrics(result.value, 1.25, 3);

    expect(metrics.executionTimeMs).toBe(1.25);
    expect(metrics.visitedNodes).toBe(result.value.visitedOrder.length);
    expect(metrics.pathLength).toBe(result.value.path.length);
    expect(metrics.totalCost).toBe(result.value.totalCost);
    expect(metrics.maxOpenSetSize).toBe(
      Math.max(...result.value.frontier.map((frontier) => frontier.length))
    );
    expect(metrics.recalculationCount).toBe(3);
    expect(metrics.closedSetSize).toBe(result.value.visitedOrder.length);
    expect(metrics.estimatedMemoryBytes).toBe(
      metrics.visitedNodes * NODE_ESTIMATE_BYTES +
        metrics.maxOpenSetSize * NODE_ESTIMATE_BYTES +
        metrics.pathLength * POS_ESTIMATE_BYTES
    );
  });

  it('compares A* and Dijkstra on the same map', () => {
    const comparison = runBenchmarkComparison({
      grid: [
        [1, 1, 1, 1],
        [1, 0, 0, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
      ],
      start: [0, 0],
      target: [3, 3],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
      weights: { name: 'A*', gWeight: 1, hWeight: 1 },
      recalculationCount: 1,
    });

    expect(comparison.astar?.algorithm).toBe('astar');
    expect(comparison.dijkstra?.algorithm).toBe('dijkstra');
    expect(comparison.dijkstra?.metrics).toBeDefined();
    expect(comparison.winner).toMatch(/astar|dijkstra|tie/);
  });

  it('creates deterministic random maps from a seed', () => {
    const first = terrainToWeightGrid(createRandomMap(8, 8, { seed: 'same-seed' }).world);
    const second = terrainToWeightGrid(createRandomMap(8, 8, { seed: 'same-seed' }).world);
    const different = terrainToWeightGrid(createRandomMap(8, 8, { seed: 'different-seed' }).world);

    expect(second).toEqual(first);
    expect(different).not.toEqual(first);
  });

  it('summarizes benchmark metric distributions', () => {
    const stats = summarizeMetric([5, 1, 8, 2, 3]);

    expect(stats.avg).toBe(3.8);
    expect(stats.min).toBe(1);
    expect(stats.max).toBe(8);
    expect(stats.p50).toBe(3);
    expect(stats.p95).toBe(8);
  });

  it('runs paired batch benchmarks for A* and Dijkstra', () => {
    const result = runBenchmarkBatch({
      iterations: 3,
      rows: 8,
      cols: 8,
      seed: 'batch-seed',
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
      weights: { name: 'A*', gWeight: 1, hWeight: 1 },
    });

    expect(result.runs).toHaveLength(3);
    expect(result.astar.runs).toBe(3);
    expect(result.dijkstra.runs).toBe(3);
    expect(result.runs[0].mapSeed).toBe('batch-seed:0');
    expect(result.runs.every((run) => run.astar && run.dijkstra)).toBe(true);
    expect(Number.isFinite(result.comparison.speedup)).toBe(true);
    expect(result.comparison.optimalityRate).toBeGreaterThanOrEqual(0);
    expect(result.comparison.optimalityRate).toBeLessThanOrEqual(1);
  });

  it('supports async cancellation for worker-backed benchmarks', async () => {
    await expect(
      runBenchmarkBatchAsync(
        {
          iterations: 3,
          rows: 8,
          cols: 8,
          seed: 'cancel-seed',
          heuristicName: 'manhattan',
          diagonal: { allowed: false },
          weights: { name: 'A*', gWeight: 1, hWeight: 1 },
        },
        { isCancelled: () => true }
      )
    ).rejects.toBeInstanceOf(BenchmarkCancelledError);
  });
});
