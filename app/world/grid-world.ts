import type { TerrainType, WorldState } from '~/world/terrain-types';
import { createTerrainCell } from '~/world/grid-utils';

export function createWorld(
  rows: number,
  cols: number,
  terrainType: TerrainType,
  presetId: string,
  presetName: string
): WorldState {
  return {
    rows,
    cols,
    presetId,
    presetName,
    cells: Array.from({ length: rows }, (_, row) =>
      Array.from({ length: cols }, (_, col) => createTerrainCell([row, col], terrainType))
    ),
  };
}
