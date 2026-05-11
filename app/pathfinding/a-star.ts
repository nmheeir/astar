import { createPathfindingMetrics } from '~/benchmark/benchmark-runner';
import { aStar } from '~/services/aStar';
import { heuristics } from '~/pathfinding/heuristics';
import type { PathfindingRequest, PathfindingResult } from '~/pathfinding/types';

export function findNpcPath(request: PathfindingRequest): PathfindingResult {
  const heuristic = heuristics[request.heuristicName];

  if (!heuristic) {
    return {
      status: 'invalid_request',
      path: [],
      metrics: null,
      debugData: null,
      error: `Unsupported heuristic: ${request.heuristicName}`,
    };
  }

  const startTime = performance.now();
  const result = aStar(
    request.grid,
    request.start,
    request.target,
    heuristic,
    request.diagonal,
    request.weights
  );
  const executionTimeMs = Math.max(0, performance.now() - startTime);

  if (!result.success) {
    return {
      status: 'invalid_request',
      path: [],
      metrics: null,
      debugData: null,
      error: result.error.message,
    };
  }

  const metrics = createPathfindingMetrics(
    result.value,
    executionTimeMs,
    request.recalculationCount
  );

  return {
    status: result.value.goalFound ? 'found' : 'fallback',
    path: result.value.path.map((item) => item.pos),
    metrics,
    debugData: result.value,
  };
}
