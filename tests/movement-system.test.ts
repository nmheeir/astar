import { describe, expect, it } from 'vitest';
import { advanceNpcOnPath } from '~/simulation/movement-system';
import type { NPC } from '~/simulation/npc-types';
import { createWorld } from '~/world/grid-world';
import { setTerrainAt } from '~/world/grid-utils';

function makeNpc(overrides: Partial<NPC> = {}): NPC {
  return {
    id: 'npc-test',
    name: 'Test NPC',
    position: [0, 0],
    spawnPosition: [0, 0],
    movementSpeed: 1,
    state: 'moving',
    pathState: {
      currentPath: [
        [0, 0],
        [0, 1],
        [0, 2],
      ],
      currentPathIndex: 0,
      lastCalculatedAtTick: 0,
      needsRecalculation: false,
      resultStatus: 'found',
    },
    ...overrides,
  };
}

describe('advanceNpcOnPath', () => {
  it('moves an NPC one path cell per tick', () => {
    const npc = makeNpc();
    const world = createWorld(3, 3, 'plain', 'test', 'Test');

    const nextNpc = advanceNpcOnPath(npc, world);

    expect(nextNpc.position).toEqual([0, 1]);
    expect(nextNpc.pathState.currentPathIndex).toBe(1);
    expect(nextNpc.state).toBe('moving');
  });

  it('marks the NPC as arrived on the final path cell', () => {
    const npc = makeNpc({
      position: [0, 1],
      pathState: {
        currentPath: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
        currentPathIndex: 1,
        lastCalculatedAtTick: 0,
        needsRecalculation: false,
        resultStatus: 'found',
      },
    });
    const world = createWorld(3, 3, 'plain', 'test', 'Test');

    const nextNpc = advanceNpcOnPath(npc, world);

    expect(nextNpc.position).toEqual([0, 2]);
    expect(nextNpc.state).toBe('arrived');
  });

  it('requests recalculation when the next path cell becomes blocked', () => {
    const npc = makeNpc();
    const world = setTerrainAt(createWorld(3, 3, 'plain', 'test', 'Test'), [0, 1], 'wall');

    const nextNpc = advanceNpcOnPath(npc, world);

    expect(nextNpc.position).toEqual([0, 0]);
    expect(nextNpc.state).toBe('blocked');
    expect(nextNpc.pathState.needsRecalculation).toBe(true);
  });

  it('marks empty paths as no_path', () => {
    const npc = makeNpc({
      pathState: {
        currentPath: [],
        currentPathIndex: 0,
        lastCalculatedAtTick: 0,
        needsRecalculation: false,
        resultStatus: 'not_found',
      },
    });
    const world = createWorld(3, 3, 'plain', 'test', 'Test');

    const nextNpc = advanceNpcOnPath(npc, world);

    expect(nextNpc.state).toBe('no_path');
    expect(nextNpc.pathState.needsRecalculation).toBe(true);
  });
});
