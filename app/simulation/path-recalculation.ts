import { findNpcPath, runBenchmarkComparison } from '~/pathfinding/a-star';
import type { BenchmarkComparison } from '~/benchmark/benchmark-types';
import type { PathfindingResult } from '~/pathfinding/types';
import type { SimulationState } from '~/simulation/simulation-types';
import { terrainToWeightGrid } from '~/world/grid-utils';

export function calculateSimulationPath(state: SimulationState): PathfindingResult {
  return findNpcPath({
    grid: terrainToWeightGrid(state.world),
    start: state.npc.position,
    target: state.target.position,
    heuristicName: state.pathfinding.heuristicName,
    diagonal: state.pathfinding.diagonal,
    weights: state.pathfinding.weights,
    recalculationCount: state.recalculationCount + 1,
  });
}

export function calculateBenchmarkComparison(state: SimulationState): BenchmarkComparison {
  return runBenchmarkComparison({
    grid: terrainToWeightGrid(state.world),
    start: state.npc.position,
    target: state.target.position,
    heuristicName: state.pathfinding.heuristicName,
    diagonal: state.pathfinding.diagonal,
    weights: state.pathfinding.weights,
    recalculationCount: state.recalculationCount,
  });
}
