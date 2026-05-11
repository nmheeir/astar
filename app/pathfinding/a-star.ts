import { createPathfindingMetrics } from '~/benchmark/benchmark-runner';
import { aStar } from '~/services/aStar';
import { heuristics } from '~/pathfinding/heuristics';
import type { PathfindingRequest, PathfindingResult } from '~/pathfinding/types';
import type { BenchmarkComparison } from '~/benchmark/benchmark-types';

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

export function runBenchmarkComparison(request: PathfindingRequest): BenchmarkComparison {
  const astar = findNpcPath({ ...request, weights: { ...request.weights, name: 'A*' } });
  const dijkstra = findNpcPath({
    ...request,
    weights: { name: 'Dijkstra', gWeight: 1, hWeight: 0 },
  });

  const astarResult = astar.metrics
    ? { algorithm: 'astar' as const, metrics: astar.metrics }
    : null;
  const dijkstraResult = dijkstra.metrics
    ? { algorithm: 'dijkstra' as const, metrics: dijkstra.metrics }
    : null;

  return {
    astar: astarResult,
    dijkstra: dijkstraResult,
    winner: pickBenchmarkWinner(astarResult, dijkstraResult),
  };
}

function pickBenchmarkWinner(
  astar: BenchmarkComparison['astar'],
  dijkstra: BenchmarkComparison['dijkstra']
): BenchmarkComparison['winner'] {
  if (!astar || !dijkstra) {
    return astar ? 'astar' : dijkstra ? 'dijkstra' : null;
  }

  if (astar.metrics.visitedNodes < dijkstra.metrics.visitedNodes) {
    return 'astar';
  }
  if (dijkstra.metrics.visitedNodes < astar.metrics.visitedNodes) {
    return 'dijkstra';
  }
  if (astar.metrics.executionTimeMs < dijkstra.metrics.executionTimeMs) {
    return 'astar';
  }
  if (dijkstra.metrics.executionTimeMs < astar.metrics.executionTimeMs) {
    return 'dijkstra';
  }
  return 'tie';
}
