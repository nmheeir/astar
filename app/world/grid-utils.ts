import type { Pos } from '~/types/pathfinding';
import { isSamePos, isValidGridIndexUsingPos } from '~/utils/grid-helpers';
import type { TerrainCell, TerrainType, WorldState } from '~/world/terrain-types';
import { terrainDefinitions } from '~/world/terrain-types';

export function createTerrainCell(pos: Pos, terrainType: TerrainType): TerrainCell {
  const terrain = terrainDefinitions[terrainType];

  return {
    pos,
    terrainType,
    movementCost: terrain.movementCost,
    passable: terrain.passable,
  };
}

export function terrainToWeightGrid(world: WorldState): number[][] {
  return world.cells.map((row) => row.map((cell) => (cell.passable ? cell.movementCost : 0)));
}

export function isWorldPosValid(world: WorldState, pos: Pos): boolean {
  return isValidGridIndexUsingPos(world.cells, pos);
}

export function isWorldPosPassable(world: WorldState, pos: Pos): boolean {
  return isWorldPosValid(world, pos) && world.cells[pos[0]][pos[1]].passable;
}

export function setTerrainAt(
  world: WorldState,
  pos: Pos,
  terrainType: TerrainType,
  protectedPositions: Pos[] = []
): WorldState {
  if (
    !isWorldPosValid(world, pos) ||
    protectedPositions.some((protectedPos) => isSamePos(pos, protectedPos))
  ) {
    return world;
  }

  return {
    ...world,
    cells: world.cells.map((row, rowIndex) =>
      row.map((cell, colIndex) =>
        isSamePos([rowIndex, colIndex], pos)
          ? createTerrainCell([rowIndex, colIndex], terrainType)
          : cell
      )
    ),
  };
}

export function cloneWorld(world: WorldState): WorldState {
  return {
    ...world,
    cells: world.cells.map((row) => row.map((cell) => ({ ...cell, pos: [...cell.pos] }))),
  };
}
