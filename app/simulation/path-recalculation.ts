import { findNpcPath } from '~/pathfinding/a-star';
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
