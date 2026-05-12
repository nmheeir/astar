import {
  calculateBenchmarkComparison,
  calculateSimulationPath,
} from '~/simulation/path-recalculation';
import {
  advanceNpcMovement,
  createNpcMotion,
  movementSpeedToSegmentDuration,
} from '~/simulation/movement-system';
import { getMapPreset } from '~/simulation/map-presets';
import { createRandomMap } from '~/simulation/random-map';
import type { NPC } from '~/simulation/npc-types';
import type { SimulationAction, SimulationState } from '~/simulation/simulation-types';
import type { Pos } from '~/types/pathfinding';
import { isSamePos } from '~/utils/grid-helpers';
import { isWorldPosPassable, setTerrainAt } from '~/world/grid-utils';

const defaultPreset = getMapPreset('training-ground');

function createNpc(position: Pos): NPC {
  const movementSpeed = 2;

  return {
    id: 'npc-scout',
    name: 'Scout NPC',
    position,
    renderPosition: { row: position[0], col: position[1] },
    spawnPosition: position,
    movementSpeed,
    state: 'idle',
    pathState: {
      currentPath: [],
      currentPathIndex: 0,
      lastCalculatedAtTick: 0,
      needsRecalculation: true,
      resultStatus: 'none',
    },
    motion: createNpcMotion(position, movementSpeed),
  };
}

function createInitialState(presetId = defaultPreset.id): SimulationState {
  const preset = getMapPreset(presetId);

  return {
    world: preset.build(),
    npc: createNpc(preset.npcSpawn),
    target: { position: preset.target, mode: 'draggable' },
    pathfinding: {
      heuristicName: 'manhattan',
      diagonal: { allowed: true, cornerCutting: 'lax', diagonalMultiplier: Math.SQRT2 },
      weights: { name: 'A*', gWeight: 1, hWeight: 1 },
      autoRecalculate: true,
      showDebugOverlay: true,
    },
    benchmark: { latest: null, history: [], comparison: null },
    debugData: null,
    isRunning: false,
    tick: 0,
    selectedTerrain: 'wall',
    interactionMode: 'move_target',
    draggingEntity: null,
    showMovementTrail: true,
    recalculationCount: 0,
  };
}

export const initialSimulationState = createInitialState();

function applyPathResult(state: SimulationState): SimulationState {
  const result = calculateSimulationPath(state);
  const recalculationCount = state.recalculationCount + 1;
  const resultStatus =
    result.status === 'found' ? 'found' : result.status === 'fallback' ? 'fallback' : 'not_found';
  const currentPath = result.path;
  const currentPathIndex = currentPath.findIndex((pos) => isSamePos(pos, state.npc.position));

  return {
    ...state,
    recalculationCount,
    debugData: result.debugData,
    benchmark: result.metrics
      ? {
          ...state.benchmark,
          latest: result.metrics,
          history: [result.metrics, ...state.benchmark.history].slice(0, 8),
        }
      : state.benchmark,
    npc: {
      ...state.npc,
      state:
        resultStatus === 'not_found'
          ? 'no_path'
          : currentPath.length <= 1
            ? 'arrived'
            : state.isRunning
              ? 'moving'
              : 'idle',
      pathState: {
        currentPath,
        currentPathIndex: Math.max(0, currentPathIndex),
        lastCalculatedAtTick: state.tick,
        needsRecalculation: false,
        resultStatus,
      },
      motion: {
        ...state.npc.motion,
        from: null,
        to: null,
        progress: 0,
        segmentDurationMs: movementSpeedToSegmentDuration(state.npc.movementSpeed),
      },
    },
  };
}

function resetToPreset(presetId: string): SimulationState {
  return createInitialState(presetId);
}

function maybeRecalculate(state: SimulationState): SimulationState {
  return state.pathfinding.autoRecalculate ? applyPathResult(state) : state;
}

function markNpcForRecalculation(state: SimulationState): SimulationState {
  return {
    ...state,
    npc: {
      ...state.npc,
      state: 'idle',
      pathState: { ...state.npc.pathState, needsRecalculation: true },
    },
  };
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function simulationReducer(
  state: SimulationState,
  action: SimulationAction
): SimulationState {
  switch (action.type) {
    case 'START_SIMULATION': {
      const nextState = state.npc.pathState.needsRecalculation ? applyPathResult(state) : state;
      return { ...nextState, isRunning: true };
    }
    case 'PAUSE_SIMULATION':
      return { ...state, isRunning: false };
    case 'RESET_SIMULATION':
      return resetToPreset(state.world.presetId);
    case 'RANDOMIZE_MAP': {
      const randomMap = createRandomMap(state.world.rows, state.world.cols);
      const npc = {
        ...state.npc,
        position: randomMap.npcSpawn,
        renderPosition: { row: randomMap.npcSpawn[0], col: randomMap.npcSpawn[1] },
        spawnPosition: randomMap.npcSpawn,
        state: 'idle' as const,
        pathState: {
          currentPath: [],
          currentPathIndex: 0,
          lastCalculatedAtTick: state.tick,
          needsRecalculation: true,
          resultStatus: 'none' as const,
        },
        motion: createNpcMotion(randomMap.npcSpawn, state.npc.movementSpeed),
      };

      return maybeRecalculate({
        ...state,
        world: randomMap.world,
        npc,
        target: { ...state.target, position: randomMap.target },
        benchmark: { latest: null, history: [], comparison: null },
        debugData: null,
        isRunning: false,
        draggingEntity: null,
        recalculationCount: 0,
      });
    }
    case 'TICK_SIMULATION': {
      const pathReadyState =
        state.npc.pathState.needsRecalculation && state.pathfinding.autoRecalculate
          ? applyPathResult(state)
          : state;
      const npc = advanceNpcMovement(
        pathReadyState.npc,
        pathReadyState.world,
        movementSpeedToSegmentDuration(pathReadyState.npc.movementSpeed)
      );
      return {
        ...pathReadyState,
        tick: pathReadyState.tick + 1,
        isRunning: npc.state !== 'arrived' && npc.state !== 'no_path',
        npc,
      };
    }
    case 'ADVANCE_SIMULATION_FRAME': {
      const pathReadyState =
        state.npc.pathState.needsRecalculation && state.pathfinding.autoRecalculate
          ? applyPathResult(state)
          : state;

      if (!pathReadyState.isRunning) {
        return pathReadyState;
      }

      const npc = advanceNpcMovement(
        pathReadyState.npc,
        pathReadyState.world,
        action.payload.deltaMs
      );

      return {
        ...pathReadyState,
        tick: pathReadyState.tick + 1,
        isRunning: npc.state !== 'arrived' && npc.state !== 'no_path',
        npc,
      };
    }
    case 'RECALCULATE_PATH':
      return applyPathResult(state);
    case 'RUN_BENCHMARK_COMPARISON':
      return {
        ...state,
        benchmark: {
          ...state.benchmark,
          comparison: calculateBenchmarkComparison(state),
        },
      };
    case 'MOVE_TARGET': {
      if (
        !isWorldPosPassable(state.world, action.payload) ||
        isSamePos(action.payload, state.npc.position)
      ) {
        return state;
      }

      const movedState = {
        ...state,
        target: { ...state.target, position: action.payload },
        npc: {
          ...state.npc,
          state: 'idle' as const,
          pathState: { ...state.npc.pathState, needsRecalculation: true },
        },
      };

      return maybeRecalculate(movedState);
    }
    case 'MOVE_NPC_SPAWN': {
      if (
        !isWorldPosPassable(state.world, action.payload) ||
        isSamePos(action.payload, state.target.position)
      ) {
        return state;
      }

      const npc = {
        ...state.npc,
        position: action.payload,
        renderPosition: { row: action.payload[0], col: action.payload[1] },
        spawnPosition: action.payload,
        state: 'idle' as const,
        pathState: {
          ...state.npc.pathState,
          currentPath: [],
          currentPathIndex: 0,
          needsRecalculation: true,
          resultStatus: 'none' as const,
        },
        motion: createNpcMotion(action.payload, state.npc.movementSpeed),
      };

      return maybeRecalculate({
        ...state,
        npc,
        debugData: null,
        isRunning: false,
      });
    }
    case 'SET_NPC_SPEED':
      return {
        ...state,
        npc: {
          ...state.npc,
          movementSpeed: clampNumber(action.payload, 0.5, 6),
          motion: {
            ...state.npc.motion,
            segmentDurationMs: movementSpeedToSegmentDuration(clampNumber(action.payload, 0.5, 6)),
          },
        },
      };
    case 'SET_HEURISTIC': {
      const nextState = {
        ...state,
        pathfinding: { ...state.pathfinding, heuristicName: action.payload },
        npc: {
          ...state.npc,
          pathState: { ...state.npc.pathState, needsRecalculation: true },
        },
      };
      return maybeRecalculate(nextState);
    }
    case 'SET_DIAGONAL_MODE': {
      const diagonal =
        action.payload === 'none'
          ? ({ allowed: false } as const)
          : ({
              allowed: true,
              cornerCutting: action.payload,
              diagonalMultiplier: state.pathfinding.diagonal.allowed
                ? state.pathfinding.diagonal.diagonalMultiplier
                : Math.SQRT2,
            } as const);
      const nextState = {
        ...state,
        pathfinding: { ...state.pathfinding, diagonal },
        npc: {
          ...state.npc,
          pathState: { ...state.npc.pathState, needsRecalculation: true },
        },
      };
      return maybeRecalculate(nextState);
    }
    case 'SET_DIAGONAL_MULTIPLIER': {
      if (!state.pathfinding.diagonal.allowed) {
        return state;
      }
      const nextState = markNpcForRecalculation({
        ...state,
        pathfinding: {
          ...state.pathfinding,
          diagonal: {
            ...state.pathfinding.diagonal,
            diagonalMultiplier: clampNumber(action.payload, 1, 2),
          },
        },
      });
      return maybeRecalculate(nextState);
    }
    case 'SET_G_WEIGHT': {
      const nextState = markNpcForRecalculation({
        ...state,
        pathfinding: {
          ...state.pathfinding,
          weights: {
            ...state.pathfinding.weights,
            gWeight: clampNumber(action.payload, 0, 3),
          },
        },
      });
      return maybeRecalculate(nextState);
    }
    case 'SET_H_WEIGHT': {
      const nextState = markNpcForRecalculation({
        ...state,
        pathfinding: {
          ...state.pathfinding,
          weights: {
            ...state.pathfinding.weights,
            hWeight: clampNumber(action.payload, 0, 3),
          },
        },
      });
      return maybeRecalculate(nextState);
    }
    case 'SET_AUTO_RECALCULATE':
      return {
        ...state,
        pathfinding: { ...state.pathfinding, autoRecalculate: action.payload },
      };
    case 'SET_DEBUG_OVERLAY':
      return {
        ...state,
        pathfinding: { ...state.pathfinding, showDebugOverlay: action.payload },
      };
    case 'SET_MOVEMENT_TRAIL':
      return { ...state, showMovementTrail: action.payload };
    case 'SET_SELECTED_TERRAIN':
      return { ...state, selectedTerrain: action.payload };
    case 'SET_INTERACTION_MODE':
      return { ...state, interactionMode: action.payload };
    case 'START_DRAG_ENTITY':
      return { ...state, draggingEntity: action.payload, isRunning: false };
    case 'DROP_ENTITY': {
      if (state.draggingEntity === 'npc') {
        return {
          ...simulationReducer(
            { ...state, draggingEntity: null },
            {
              type: 'MOVE_NPC_SPAWN',
              payload: action.payload,
            }
          ),
          draggingEntity: null,
        };
      }
      if (state.draggingEntity === 'target') {
        return {
          ...simulationReducer(
            { ...state, draggingEntity: null },
            {
              type: 'MOVE_TARGET',
              payload: action.payload,
            }
          ),
          draggingEntity: null,
        };
      }
      return state;
    }
    case 'CANCEL_DRAG_ENTITY':
      return { ...state, draggingEntity: null };
    case 'PAINT_TERRAIN': {
      const world = setTerrainAt(state.world, action.payload, state.selectedTerrain, [
        state.npc.position,
        state.target.position,
      ]);

      if (world === state.world) {
        return state;
      }

      const nextState = {
        ...state,
        world,
        npc: {
          ...state.npc,
          state: 'idle' as const,
          pathState: { ...state.npc.pathState, needsRecalculation: true },
        },
      };

      return maybeRecalculate(nextState);
    }
    case 'LOAD_MAP_PRESET':
      return resetToPreset(action.payload);
    default:
      return state;
  }
}
