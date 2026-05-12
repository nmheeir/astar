import type { HeuristicName } from '~/pathfinding/heuristics';
import type { DiagonalConfig, Pos } from '~/types/pathfinding';

export type VisualizationAlgorithm = 'astar' | 'dijkstra';

export type VisualizationPhase =
  | 'select_current'
  | 'mark_visited'
  | 'expand_neighbors'
  | 'update_cost'
  | 'final_path';

export type VisualizationNode = {
  pos: Pos;
  gCost: number;
  hCost: number;
  fCost: number;
};

export type CostData = {
  g: number;
  h: number;
  f: number;
  parent?: Pos;
};

export type VisualizationStep = {
  stepIndex: number;
  phase: VisualizationPhase;
  currentNode: VisualizationNode | null;
  expandedNeighbors: Pos[];
  updatedNodes: Pos[];
  openSet: VisualizationNode[];
  closedSet: VisualizationNode[];
  path: Pos[];
  costs: Record<string, CostData>;
  totalPathCost: number | null;
};

export type VisualizationRequest = {
  algorithm: VisualizationAlgorithm;
  grid: number[][];
  start: Pos;
  goal: Pos;
  heuristicName: HeuristicName;
  diagonal: DiagonalConfig;
};

export type VisualizationState = {
  algorithm: VisualizationAlgorithm;
  steps: VisualizationStep[];
  currentStepIndex: number;
  isPlaying: boolean;
  speedMs: number;
  lastRunKey: string | null;
};

export type VisualizationAction =
  | { type: 'RUN_VISUALIZATION'; payload: { request: VisualizationRequest; runKey: string } }
  | { type: 'PLAY_VISUALIZATION' }
  | { type: 'PAUSE_VISUALIZATION' }
  | { type: 'RESET_VISUALIZATION' }
  | { type: 'SET_VISUALIZATION_STEP'; payload: number }
  | { type: 'NEXT_VISUALIZATION_STEP' }
  | { type: 'JUMP_TO_FINAL_STEP' }
  | { type: 'SET_VISUALIZATION_SPEED'; payload: number }
  | { type: 'SET_VISUALIZATION_ALGORITHM'; payload: VisualizationAlgorithm };
