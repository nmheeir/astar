import type { BenchmarkBatchResult } from '~/benchmark/benchmark-types';

export const LATEST_BENCHMARK_STORAGE_KEY = 'astar.latestBenchmarkResult';

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function saveLatestBenchmarkResult(
  result: BenchmarkBatchResult,
  storage = getSessionStorage()
): boolean {
  if (!storage) {
    return false;
  }

  storage.setItem(LATEST_BENCHMARK_STORAGE_KEY, JSON.stringify(result));
  return true;
}

export function loadLatestBenchmarkResult(
  storage = getSessionStorage()
): BenchmarkBatchResult | null {
  if (!storage) {
    return null;
  }

  const raw = storage.getItem(LATEST_BENCHMARK_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    return isBenchmarkBatchResult(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getSessionStorage(): StorageLike | null {
  return typeof window === 'undefined' ? null : window.sessionStorage;
}

function isBenchmarkBatchResult(value: unknown): value is BenchmarkBatchResult {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRecord(value.config) &&
    typeof value.config.iterations === 'number' &&
    typeof value.config.rows === 'number' &&
    typeof value.config.cols === 'number' &&
    typeof value.config.seed === 'string' &&
    isRecord(value.astar) &&
    isRecord(value.dijkstra) &&
    isRecord(value.comparison) &&
    Array.isArray(value.runs)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
