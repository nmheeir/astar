import type { Pos } from '~/types/pathfinding';
import { createTerrainCell } from '~/world/grid-utils';
import type { TerrainType, WorldState } from '~/world/terrain-types';

type RandomMap = {
  world: WorldState;
  npcSpawn: Pos;
  target: Pos;
};

type RandomMapOptions = {
  seed?: string;
};

type RandomSource = () => number;

const terrainWeights: Array<{ terrain: TerrainType; weight: number }> = [
  { terrain: 'plain', weight: 48 },
  { terrain: 'forest', weight: 18 },
  { terrain: 'water', weight: 12 },
  { terrain: 'mountain', weight: 8 },
  { terrain: 'wall', weight: 14 },
];

export function createRandomMap(
  rows: number,
  cols: number,
  options: RandomMapOptions = {}
): RandomMap {
  const safeRows = Math.max(2, rows);
  const safeCols = Math.max(2, cols);
  const npcSpawn: Pos = [Math.min(1, safeRows - 1), Math.min(1, safeCols - 1)];
  const target: Pos = [Math.max(0, safeRows - 2), Math.max(0, safeCols - 2)];
  const random = options.seed ? createSeededRandom(options.seed) : Math.random;
  const guaranteedPath = createGuaranteedPath(npcSpawn, target, random);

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
          const terrain = guaranteedPath.has(posKey(pos)) ? 'plain' : pickRandomTerrain(random);
          return createTerrainCell(pos, terrain);
        })
      ),
    },
  };
}

export function createSeededRandom(seed: string): RandomSource {
  let state = hashSeed(seed);

  return function seededRandom() {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function createGuaranteedPath(start: Pos, target: Pos, random: RandomSource): Set<string> {
  const path = new Set<string>([posKey(start)]);
  let current: Pos = [...start];

  while (current[0] !== target[0] || current[1] !== target[1]) {
    const canMoveRow = current[0] !== target[0];
    const canMoveCol = current[1] !== target[1];
    const moveRow = canMoveRow && (!canMoveCol || random() < 0.5);

    current = moveRow
      ? [current[0] + Math.sign(target[0] - current[0]), current[1]]
      : [current[0], current[1] + Math.sign(target[1] - current[1])];
    path.add(posKey(current));
  }

  return path;
}

function pickRandomTerrain(random: RandomSource): TerrainType {
  const totalWeight = terrainWeights.reduce((sum, item) => sum + item.weight, 0);
  let roll = random() * totalWeight;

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

function hashSeed(seed: string): number {
  let hash = 2166136261;

  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}
