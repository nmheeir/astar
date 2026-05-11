import { describe, expect, it } from 'vitest';
import {
  createPathfindingMetrics,
  NODE_ESTIMATE_BYTES,
  POS_ESTIMATE_BYTES,
} from '~/benchmark/benchmark-runner';
import { runBenchmarkComparison } from '~/pathfinding/a-star';
import { aStar } from '~/services/aStar';
import { manhattan } from '~/utils/heuristics';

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
});
