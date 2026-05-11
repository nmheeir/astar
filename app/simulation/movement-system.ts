import type { NPC, NpcMotion, Vec2 } from '~/simulation/npc-types';
import type { Pos } from '~/types/pathfinding';
import { isSamePos } from '~/utils/grid-helpers';
import { isWorldPosPassable } from '~/world/grid-utils';
import type { WorldState } from '~/world/terrain-types';

export function createNpcMotion(position: Pos, movementSpeed: number): NpcMotion {
  return {
    renderPosition: posToVec(position),
    from: null,
    to: null,
    progress: 0,
    segmentDurationMs: movementSpeedToSegmentDuration(movementSpeed),
    trail: [position],
  };
}

export function movementSpeedToSegmentDuration(movementSpeed: number): number {
  const cellsPerSecond = Math.max(0.25, movementSpeed);
  return 1000 / cellsPerSecond;
}

export function advanceNpcMovement(npc: NPC, world: WorldState, deltaMs: number): NPC {
  const path = npc.pathState.currentPath;

  if (path.length === 0) {
    return {
      ...npc,
      state: 'no_path',
      pathState: { ...npc.pathState, needsRecalculation: true },
    };
  }

  if (npc.state === 'arrived' || npc.state === 'no_path') {
    return npc;
  }

  const currentIndex = npc.pathState.currentPathIndex;
  const nextIndex = currentIndex + 1;

  if (nextIndex >= path.length) {
    return {
      ...npc,
      state: 'arrived',
      renderPosition: posToVec(npc.position),
      motion: {
        ...npc.motion,
        renderPosition: posToVec(npc.position),
        from: null,
        to: null,
        progress: 1,
      },
    };
  }

  const from = path[currentIndex] ?? npc.position;
  const to = path[nextIndex];

  if (!isWorldPosPassable(world, to)) {
    return {
      ...npc,
      state: 'blocked',
      pathState: { ...npc.pathState, needsRecalculation: true },
      motion: { ...npc.motion, from: null, to: null, progress: 0 },
    };
  }

  const segmentDurationMs = movementSpeedToSegmentDuration(npc.movementSpeed);
  const activeFrom = npc.motion.from && isSamePos(npc.motion.from, from) ? npc.motion.from : from;
  const activeTo = npc.motion.to && isSamePos(npc.motion.to, to) ? npc.motion.to : to;
  const currentProgress =
    npc.motion.from &&
    npc.motion.to &&
    isSamePos(npc.motion.from, from) &&
    isSamePos(npc.motion.to, to)
      ? npc.motion.progress
      : 0;
  const nextProgress = Math.min(1, currentProgress + Math.max(0, deltaMs) / segmentDurationMs);

  if (nextProgress < 1) {
    const renderPosition = interpolatePos(activeFrom, activeTo, nextProgress);
    return {
      ...npc,
      state: 'moving',
      renderPosition,
      motion: {
        ...npc.motion,
        renderPosition,
        from: activeFrom,
        to: activeTo,
        progress: nextProgress,
        segmentDurationMs,
      },
    };
  }

  const trail = appendUniqueTrail(npc.motion.trail, to);

  return {
    ...npc,
    position: to,
    renderPosition: posToVec(to),
    state: nextIndex >= path.length - 1 ? 'arrived' : 'moving',
    pathState: {
      ...npc.pathState,
      currentPathIndex: nextIndex,
      needsRecalculation: false,
    },
    motion: {
      ...npc.motion,
      renderPosition: posToVec(to),
      from: null,
      to: null,
      progress: 0,
      segmentDurationMs,
      trail,
    },
  };
}

export function advanceNpcOnPath(npc: NPC, world: WorldState): NPC {
  return advanceNpcMovement(npc, world, movementSpeedToSegmentDuration(npc.movementSpeed));
}

function posToVec(pos: Pos): Vec2 {
  return { row: pos[0], col: pos[1] };
}

function interpolatePos(from: Pos, to: Pos, progress: number): Vec2 {
  return {
    row: from[0] + (to[0] - from[0]) * progress,
    col: from[1] + (to[1] - from[1]) * progress,
  };
}

function appendUniqueTrail(trail: Pos[], pos: Pos): Pos[] {
  if (trail.some((item) => isSamePos(item, pos))) {
    return trail;
  }
  return [...trail, pos];
}
