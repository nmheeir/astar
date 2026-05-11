import type { AStarData } from '~/types/pathfinding';
import type { PathfindingMetrics } from '~/benchmark/benchmark-types';

export const NODE_ESTIMATE_BYTES = 64;
export const POS_ESTIMATE_BYTES = 16;

export function createPathfindingMetrics(
  data: AStarData,
  executionTimeMs: number,
  recalculationCount: number
): PathfindingMetrics {
  const visitedNodes = data.visitedOrder.length;
  const pathLength = data.path.length;
  const maxOpenSetSize = data.frontier.reduce((max, frontier) => Math.max(max, frontier.length), 0);

  return {
    executionTimeMs,
    visitedNodes,
    pathLength,
    totalCost: data.totalCost,
    maxOpenSetSize,
    recalculationCount,
    closedSetSize: visitedNodes,
    estimatedMemoryBytes:
      visitedNodes * NODE_ESTIMATE_BYTES +
      maxOpenSetSize * NODE_ESTIMATE_BYTES +
      pathLength * POS_ESTIMATE_BYTES,
  };
}
