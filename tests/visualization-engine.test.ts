import { describe, expect, it } from 'vitest';
import { buildVisualizationSteps } from '~/visualization/visualization-engine';

describe('buildVisualizationSteps', () => {
  it('emits A* steps with current node, open set, closed set, and costs', () => {
    const steps = buildVisualizationSteps({
      algorithm: 'astar',
      grid: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      start: [0, 0],
      goal: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
    });

    expect(steps.length).toBeGreaterThan(0);
    expect(steps.some((step) => step.phase === 'select_current')).toBe(true);
    expect(steps.some((step) => step.phase === 'expand_neighbors')).toBe(true);
    expect(steps.some((step) => step.phase === 'update_cost')).toBe(true);
    expect(steps[0].currentNode?.pos).toEqual([0, 0]);
    expect(steps[0].costs['0,0']).toMatchObject({ g: 1, h: 4, f: 5 });
  });

  it('emits Dijkstra costs with h = 0 and f = g', () => {
    const steps = buildVisualizationSteps({
      algorithm: 'dijkstra',
      grid: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      start: [0, 0],
      goal: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
    });
    const finalStep = steps.at(-1);

    expect(finalStep?.costs['2,2'].h).toBe(0);
    expect(finalStep?.costs['2,2'].f).toBe(finalStep?.costs['2,2'].g);
  });

  it('does not add obstacle cells as neighbors', () => {
    const steps = buildVisualizationSteps({
      algorithm: 'astar',
      grid: [
        [1, 0, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      start: [0, 0],
      goal: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
    });

    expect(steps.flatMap((step) => step.expandedNeighbors)).not.toContainEqual([0, 1]);
    expect(steps.flatMap((step) => step.updatedNodes)).not.toContainEqual([0, 1]);
  });

  it('contains final shortest path and total path cost', () => {
    const steps = buildVisualizationSteps({
      algorithm: 'astar',
      grid: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      start: [0, 0],
      goal: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
    });
    const finalStep = steps.at(-1);

    expect(finalStep?.phase).toBe('final_path');
    expect(finalStep?.path[0]).toEqual([0, 0]);
    expect(finalStep?.path.at(-1)).toEqual([2, 2]);
    expect(finalStep?.totalPathCost).toBeGreaterThan(0);
  });

  it('emits explored steps but no final path when the goal is unreachable', () => {
    const steps = buildVisualizationSteps({
      algorithm: 'astar',
      grid: [
        [1, 1, 1],
        [0, 0, 0],
        [1, 1, 1],
      ],
      start: [0, 0],
      goal: [2, 2],
      heuristicName: 'manhattan',
      diagonal: { allowed: false },
    });
    const finalStep = steps.at(-1);

    expect(steps.length).toBeGreaterThan(1);
    expect(finalStep?.phase).toBe('final_path');
    expect(finalStep?.path).toEqual([]);
    expect(finalStep?.totalPathCost).toBeNull();
  });
});
