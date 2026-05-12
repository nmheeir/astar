import type { BenchmarkBatchResult, PathfindingMetrics } from '~/benchmark/benchmark-types';

export function createBenchmarkJson(result: BenchmarkBatchResult): string {
  return JSON.stringify(result, null, 2);
}

export function createBenchmarkCsv(result: BenchmarkBatchResult): string {
  const rows: Array<Array<string | number>> = [
    [
      'iteration',
      'mapSeed',
      'algorithm',
      'status',
      'executionTimeMs',
      'visitedNodes',
      'maxOpenSetSize',
      'pathLength',
      'totalCost',
      'estimatedMemoryBytes',
    ],
  ];

  for (const run of result.runs) {
    rows.push(createCsvMetricRow(run.iteration, run.mapSeed, 'astar', run.astarStatus, run.astar));
    rows.push(
      createCsvMetricRow(run.iteration, run.mapSeed, 'dijkstra', run.dijkstraStatus, run.dijkstra)
    );
  }

  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

function createCsvMetricRow(
  iteration: number,
  mapSeed: string,
  algorithm: string,
  status: string,
  metrics: PathfindingMetrics | null
): Array<string | number> {
  return [
    iteration,
    mapSeed,
    algorithm,
    status,
    metrics?.executionTimeMs ?? '',
    metrics?.visitedNodes ?? '',
    metrics?.maxOpenSetSize ?? '',
    metrics?.pathLength ?? '',
    metrics?.totalCost ?? '',
    metrics?.estimatedMemoryBytes ?? '',
  ];
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
