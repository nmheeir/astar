import type { AStarData } from '~/types/pathfinding';
import type { PathfindingMetrics } from '~/benchmark/benchmark-types';

export function createPathfindingMetrics(
  data: AStarData,
  executionTimeMs: number,
  recalculationCount: number
): PathfindingMetrics {
  return {
    executionTimeMs,
    visitedNodes: data.visitedOrder.length,
    pathLength: data.path.length,
    totalCost: data.totalCost,
    maxOpenSetSize: data.frontier.reduce((max, frontier) => Math.max(max, frontier.length), 0),
    recalculationCount,
  };
}
