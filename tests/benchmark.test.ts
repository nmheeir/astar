import { describe, expect, it } from 'vitest';
import { createPathfindingMetrics } from '~/benchmark/benchmark-runner';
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
  });
});
