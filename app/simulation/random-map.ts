import type { Pos } from '~/types/pathfinding';
import { createTerrainCell } from '~/world/grid-utils';
import type { TerrainType, WorldState } from '~/world/terrain-types';

type RandomMap = {
  world: WorldState;
  npcSpawn: Pos;
  target: Pos;
};

const terrainWeights: Array<{ terrain: TerrainType; weight: number }> = [
  { terrain: 'plain', weight: 48 },
  { terrain: 'forest', weight: 18 },
  { terrain: 'water', weight: 12 },
  { terrain: 'mountain', weight: 8 },
  { terrain: 'wall', weight: 14 },
];

export function createRandomMap(rows: number, cols: number): RandomMap {
  const safeRows = Math.max(2, rows);
  const safeCols = Math.max(2, cols);
  const npcSpawn: Pos = [Math.min(1, safeRows - 1), Math.min(1, safeCols - 1)];
  const target: Pos = [Math.max(0, safeRows - 2), Math.max(0, safeCols - 2)];
  const guaranteedPath = createGuaranteedPath(npcSpawn, target);

  return {
    npcSpawn,
    target,
    world: {
      rows: safeRows,
      cols: safeCols,
      presetId: 'random-map',
      presetName: 'Random Map',
      cells: Array.from({ length: safeRows }, (_, row) =>
        Array.from({ length: safeCols }, (_, col) => {
          const pos: Pos = [row, col];
          const terrain = guaranteedPath.has(posKey(pos)) ? 'plain' : pickRandomTerrain();
          return createTerrainCell(pos, terrain);
        })
      ),
    },
  };
}

function createGuaranteedPath(start: Pos, target: Pos): Set<string> {
  const path = new Set<string>([posKey(start)]);
  let current: Pos = [...start];

  while (current[0] !== target[0] || current[1] !== target[1]) {
    const canMoveRow = current[0] !== target[0];
    const canMoveCol = current[1] !== target[1];
    const moveRow = canMoveRow && (!canMoveCol || Math.random() < 0.5);

    current = moveRow
      ? [current[0] + Math.sign(target[0] - current[0]), current[1]]
      : [current[0], current[1] + Math.sign(target[1] - current[1])];
    path.add(posKey(current));
  }

  return path;
}

function pickRandomTerrain(): TerrainType {
  const totalWeight = terrainWeights.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const item of terrainWeights) {
    roll -= item.weight;
    if (roll <= 0) {
      return item.terrain;
    }
  }

  return 'plain';
}

function posKey(pos: Pos): string {
  return `${pos[0]},${pos[1]}`;
}
