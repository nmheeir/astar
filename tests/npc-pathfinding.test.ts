import { describe, expect, it } from 'vitest';
import { findNpcPath } from '~/pathfinding/a-star';

describe('findNpcPath', () => {
  it('returns a game-oriented pathfinding result with benchmark metrics', () => {
    const result = findNpcPath({
      grid: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      start: [0, 0],
      target: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
      weights: { name: 'A*', gWeight: 1, hWeight: 1 },
      recalculationCount: 1,
    });

    expect(result.status).toBe('found');
    expect(result.path[0]).toEqual([0, 0]);
    expect(result.path.at(-1)).toEqual([2, 2]);
    expect(result.metrics?.visitedNodes).toBe(result.debugData?.visitedOrder.length);
    expect(result.metrics?.pathLength).toBe(result.path.length);
    expect(result.metrics?.executionTimeMs).toBeGreaterThanOrEqual(0);
    expect(result.metrics?.recalculationCount).toBe(1);
  });

  it('reports fallback when the target is unreachable but a closest reachable path exists', () => {
    const result = findNpcPath({
      grid: [
        [1, 1, 1],
        [0, 0, 0],
        [1, 1, 1],
      ],
      start: [0, 0],
      target: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
      weights: { name: 'A*', gWeight: 1, hWeight: 1 },
      recalculationCount: 2,
    });

    expect(result.status).toBe('fallback');
    expect(result.debugData?.goalFound).toBe(false);
    expect(result.path.length).toBeGreaterThan(0);
  });

  it('returns invalid_request for blocked NPC or target positions', () => {
    const result = findNpcPath({
      grid: [
        [0, 1],
        [1, 1],
      ],
      start: [0, 0],
      target: [1, 1],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
      weights: { name: 'A*', gWeight: 1, hWeight: 1 },
      recalculationCount: 1,
    });

    expect(result.status).toBe('invalid_request');
    expect(result.path).toEqual([]);
    expect(result.metrics).toBeNull();
  });
});
