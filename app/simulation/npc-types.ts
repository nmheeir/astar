import type { Pos } from '~/types/pathfinding';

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

export type NPC = {
  id: string;
  name: string;
  position: Pos;
  spawnPosition: Pos;
  movementSpeed: number;
  state: MovementState;
  pathState: PathState;
};

export type Target = {
  position: Pos;
  mode: 'static' | 'draggable';
};
