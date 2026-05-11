import type { PathfindingMetrics } from '~/benchmark/benchmark-types';
import type { AStarData, DiagonalConfig, Pos, Weights } from '~/types/pathfinding';
import type { HeuristicName } from '~/pathfinding/heuristics';

export type PathfindingRequest = {
  grid: number[][];
  start: Pos;
  target: Pos;
  heuristicName: HeuristicName;
  diagonal: DiagonalConfig;
  weights: Weights;
  recalculationCount: number;
};

export type PathfindingStatus = 'found' | 'fallback' | 'not_found' | 'invalid_request';

export type PathfindingResult = {
  status: PathfindingStatus;
  path: Pos[];
  metrics: PathfindingMetrics | null;
  debugData: AStarData | null;
  error?: string;
};
