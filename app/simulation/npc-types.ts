import type { Pos } from '~/types/pathfinding';

export type Vec2 = { row: number; col: number };

export type MovementState =
  | 'idle'
  | 'calculating_path'
  | 'moving'
  | 'blocked'
  | 'arrived'
  | 'no_path';

export type PathResultStatus = 'none' | 'found' | 'not_found' | 'fallback';

export type PathState = {
  currentPath: Pos[];
  currentPathIndex: number;
  lastCalculatedAtTick: number;
  needsRecalculation: boolean;
  resultStatus: PathResultStatus;
};

export type NpcMotion = {
  renderPosition: Vec2;
  from: Pos | null;
  to: Pos | null;
  progress: number;
  segmentDurationMs: number;
  trail: Pos[];
};

export type NPC = {
  id: string;
  name: string;
  position: Pos;
  renderPosition: Vec2;
  spawnPosition: Pos;
  movementSpeed: number;
  state: MovementState;
  pathState: PathState;
  motion: NpcMotion;
};

export type Target = {
  position: Pos;
  mode: 'static' | 'draggable';
};
