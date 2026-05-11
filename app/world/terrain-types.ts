import type { Pos } from '~/types/pathfinding';

export type TerrainType = 'plain' | 'forest' | 'water' | 'mountain' | 'wall';

export type TerrainCell = {
  pos: Pos;
  terrainType: TerrainType;
  movementCost: number;
  passable: boolean;
};

export type WorldState = {
  cells: TerrainCell[][];
  rows: number;
  cols: number;
  presetId: string;
  presetName: string;
};

export const terrainDefinitions: Record<
  TerrainType,
  { label: string; movementCost: number; passable: boolean }
> = {
  plain: { label: 'Plain', movementCost: 1, passable: true },
  forest: { label: 'Forest', movementCost: 3, passable: true },
  water: { label: 'Water', movementCost: 5, passable: true },
  mountain: { label: 'Mountain', movementCost: 8, passable: true },
  wall: { label: 'Wall', movementCost: 0, passable: false },
};
