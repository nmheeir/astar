import type { PathfindingMetrics } from '~/benchmark/benchmark-types';

export function summarizeBenchmarkHistory(history: PathfindingMetrics[]) {
  if (history.length === 0) {
    return {
      averageExecutionTimeMs: 0,
      averageVisitedNodes: 0,
      bestExecutionTimeMs: 0,
      runs: 0,
    };
  }

  const totalExecutionTime = history.reduce((sum, item) => sum + item.executionTimeMs, 0);
  const totalVisitedNodes = history.reduce((sum, item) => sum + item.visitedNodes, 0);
  const bestExecutionTimeMs = Math.min(...history.map((item) => item.executionTimeMs));

  return {
    averageExecutionTimeMs: totalExecutionTime / history.length,
    averageVisitedNodes: totalVisitedNodes / history.length,
    bestExecutionTimeMs,
    runs: history.length,
  };
}
