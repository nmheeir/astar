import { describe, expect, it } from 'vitest';
import { mapPresets } from '~/simulation/map-presets';
import { createWorld } from '~/world/grid-world';
import { isWorldPosPassable, setTerrainAt, terrainToWeightGrid } from '~/world/grid-utils';

describe('grid world helpers', () => {
  it('converts terrain cells to movement-cost grids', () => {
    let world = createWorld(2, 3, 'plain', 'test', 'Test');
    world = setTerrainAt(world, [0, 1], 'forest');
    world = setTerrainAt(world, [1, 2], 'wall');

    expect(terrainToWeightGrid(world)).toEqual([
      [1, 3, 1],
      [1, 1, 0],
    ]);
    expect(isWorldPosPassable(world, [1, 2])).toBe(false);
  });

  it('does not overwrite protected NPC or target cells', () => {
    const world = createWorld(2, 2, 'plain', 'test', 'Test');
    const updated = setTerrainAt(world, [0, 0], 'wall', [
      [0, 0],
      [1, 1],
    ]);

    expect(updated.cells[0][0].terrainType).toBe('plain');
  });

  it('map presets generate valid rectangular worlds', () => {
    for (const preset of mapPresets) {
      const world = preset.build();
      expect(world.cells).toHaveLength(world.rows);
      expect(world.cells.every((row) => row.length === world.cols)).toBe(true);
      expect(isWorldPosPassable(world, preset.npcSpawn)).toBe(true);
      expect(isWorldPosPassable(world, preset.target)).toBe(true);
    }
  });
});
