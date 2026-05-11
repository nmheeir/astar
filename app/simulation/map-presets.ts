import type { Pos } from '~/types/pathfinding';
import { createWorld } from '~/world/grid-world';
import { setTerrainAt } from '~/world/grid-utils';
import type { TerrainType, WorldState } from '~/world/terrain-types';

export type MapPreset = {
  id: string;
  name: string;
  description: string;
  npcSpawn: Pos;
  target: Pos;
  build: () => WorldState;
};

function paint(world: WorldState, positions: Pos[], terrain: TerrainType): WorldState {
  return positions.reduce((nextWorld, pos) => setTerrainAt(nextWorld, pos, terrain), world);
}

function range(count: number, makePos: (index: number) => Pos): Pos[] {
  return Array.from({ length: count }, (_, index) => makePos(index));
}

export const mapPresets: MapPreset[] = [
  {
    id: 'training-ground',
    name: 'Training Ground',
    description: 'Open map for baseline A* behavior.',
    npcSpawn: [1, 1],
    target: [10, 10],
    build: () => createWorld(12, 12, 'plain', 'training-ground', 'Training Ground'),
  },
  {
    id: 'forest-pass',
    name: 'Forest Pass',
    description: 'Weighted terrain encourages cheaper detours.',
    npcSpawn: [1, 1],
    target: [10, 10],
    build: () => {
      let world = createWorld(12, 12, 'plain', 'forest-pass', 'Forest Pass');
      world = paint(
        world,
        range(10, (index) => [index + 1, 5]),
        'forest'
      );
      world = paint(
        world,
        range(7, (index) => [4, index + 2]),
        'water'
      );
      return paint(
        world,
        range(5, (index) => [7, index + 4]),
        'mountain'
      );
    },
  },
  {
    id: 'maze-corridor',
    name: 'Maze Corridor',
    description: 'Static walls create a path-planning maze.',
    npcSpawn: [1, 1],
    target: [10, 10],
    build: () => {
      let world = createWorld(12, 12, 'plain', 'maze-corridor', 'Maze Corridor');
      world = paint(
        world,
        range(10, (index) => [3, index]),
        'wall'
      );
      world = paint(
        world,
        range(10, (index) => [8, index + 2]),
        'wall'
      );
      world = paint(
        world,
        range(6, (index) => [index + 3, 6]),
        'wall'
      );
      world = setTerrainAt(world, [3, 1], 'plain');
      world = setTerrainAt(world, [8, 10], 'plain');
      world = setTerrainAt(world, [6, 6], 'plain');
      return world;
    },
  },
  {
    id: 'dynamic-obstacle-demo',
    name: 'Dynamic Obstacle',
    description: 'A central route that is useful for recalculation demos.',
    npcSpawn: [1, 1],
    target: [10, 10],
    build: () => {
      let world = createWorld(12, 12, 'plain', 'dynamic-obstacle-demo', 'Dynamic Obstacle');
      world = paint(
        world,
        range(12, (index) => [5, index]),
        'forest'
      );
      world = paint(
        world,
        range(8, (index) => [index + 2, 8]),
        'wall'
      );
      world = setTerrainAt(world, [5, 4], 'plain');
      world = setTerrainAt(world, [5, 5], 'plain');
      world = setTerrainAt(world, [5, 8], 'plain');
      return world;
    },
  },
];

export function getMapPreset(id: string): MapPreset {
  return mapPresets.find((preset) => preset.id === id) ?? mapPresets[0];
}
