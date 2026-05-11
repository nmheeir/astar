import type { NPC } from '~/simulation/npc-types';
import type { WorldState } from '~/world/terrain-types';
import { isSamePos } from '~/utils/grid-helpers';
import { isWorldPosPassable } from '~/world/grid-utils';

export function advanceNpcOnPath(npc: NPC, world: WorldState): NPC {
  const path = npc.pathState.currentPath;

  if (path.length === 0) {
    return {
      ...npc,
      state: 'no_path',
      pathState: { ...npc.pathState, needsRecalculation: true },
    };
  }

  let nextNpc = npc;
  const stepsToMove = Math.max(1, Math.floor(npc.movementSpeed));

  for (let step = 0; step < stepsToMove; step++) {
    const nextIndex = nextNpc.pathState.currentPathIndex + 1;

    if (nextIndex >= path.length) {
      return { ...nextNpc, state: 'arrived' };
    }

    const nextPos = path[nextIndex];

    if (!isWorldPosPassable(world, nextPos)) {
      return {
        ...nextNpc,
        state: 'blocked',
        pathState: { ...nextNpc.pathState, needsRecalculation: true },
      };
    }

    nextNpc = {
      ...nextNpc,
      position: nextPos,
      state: nextIndex >= path.length - 1 ? 'arrived' : 'moving',
      pathState: {
        ...nextNpc.pathState,
        currentPathIndex: nextIndex,
        needsRecalculation: false,
      },
    };

    if (isSamePos(nextNpc.position, path[path.length - 1])) {
      return { ...nextNpc, state: 'arrived' };
    }
  }

  return nextNpc;
}
