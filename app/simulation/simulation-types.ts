import type { BenchmarkState } from '~/benchmark/benchmark-types';
import type { HeuristicName } from '~/pathfinding/heuristics';
import type { NPC, Target } from '~/simulation/npc-types';
import type { AStarData, DiagonalConfig, Pos, Weights } from '~/types/pathfinding';
import type { TerrainType, WorldState } from '~/world/terrain-types';

export type PathfindingConfig = {
  heuristicName: HeuristicName;
  diagonal: DiagonalConfig;
  weights: Weights;
  autoRecalculate: boolean;
  showDebugOverlay: boolean;
};

export type SimulationState = {
  world: WorldState;
  npc: NPC;
  target: Target;
  pathfinding: PathfindingConfig;
  benchmark: BenchmarkState;
  debugData: AStarData | null;
  isRunning: boolean;
  tick: number;
  selectedTerrain: TerrainType;
  interactionMode: 'move_target' | 'paint_terrain';
  draggingEntity: 'npc' | 'target' | null;
  showMovementTrail: boolean;
  recalculationCount: number;
};

export type SimulationAction =
  | { type: 'START_SIMULATION' }
  | { type: 'PAUSE_SIMULATION' }
  | { type: 'RESET_SIMULATION' }
  | { type: 'RANDOMIZE_MAP' }
  | { type: 'TICK_SIMULATION' }
  | { type: 'ADVANCE_SIMULATION_FRAME'; payload: { deltaMs: number } }
  | { type: 'RECALCULATE_PATH' }
  | { type: 'RUN_BENCHMARK_COMPARISON' }
  | { type: 'MOVE_TARGET'; payload: Pos }
  | { type: 'MOVE_NPC_SPAWN'; payload: Pos }
  | { type: 'SET_NPC_SPEED'; payload: number }
  | { type: 'SET_HEURISTIC'; payload: HeuristicName }
  | { type: 'SET_DIAGONAL_MODE'; payload: 'none' | 'strict' | 'lax' }
  | { type: 'SET_DIAGONAL_MULTIPLIER'; payload: number }
  | { type: 'SET_G_WEIGHT'; payload: number }
  | { type: 'SET_H_WEIGHT'; payload: number }
  | { type: 'SET_AUTO_RECALCULATE'; payload: boolean }
  | { type: 'SET_DEBUG_OVERLAY'; payload: boolean }
  | { type: 'SET_MOVEMENT_TRAIL'; payload: boolean }
  | { type: 'SET_SELECTED_TERRAIN'; payload: TerrainType }
  | { type: 'SET_INTERACTION_MODE'; payload: 'move_target' | 'paint_terrain' }
  | { type: 'START_DRAG_ENTITY'; payload: 'npc' | 'target' }
  | { type: 'DROP_ENTITY'; payload: Pos }
  | { type: 'CANCEL_DRAG_ENTITY' }
  | { type: 'PAINT_TERRAIN'; payload: Pos }
  | { type: 'LOAD_MAP_PRESET'; payload: string };
