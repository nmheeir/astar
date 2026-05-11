import { calculateSimulationPath } from '~/simulation/path-recalculation';
import { advanceNpcOnPath } from '~/simulation/movement-system';
import { getMapPreset } from '~/simulation/map-presets';
import type { NPC } from '~/simulation/npc-types';
import type { SimulationAction, SimulationState } from '~/simulation/simulation-types';
import type { Pos } from '~/types/pathfinding';
import { isSamePos } from '~/utils/grid-helpers';
import { isWorldPosPassable, setTerrainAt } from '~/world/grid-utils';

const defaultPreset = getMapPreset('training-ground');

function createNpc(position: Pos): NPC {
  return {
    id: 'npc-scout',
    name: 'Scout NPC',
    position,
    spawnPosition: position,
    movementSpeed: 1,
    state: 'idle',
    pathState: {
      currentPath: [],
      currentPathIndex: 0,
      lastCalculatedAtTick: 0,
      needsRecalculation: true,
      resultStatus: 'none',
    },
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
    benchmark: { latest: null, history: [] },
    debugData: null,
    isRunning: false,
    tick: 0,
    selectedTerrain: 'wall',
    interactionMode: 'move_target',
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
          latest: result.metrics,
          history: [result.metrics, ...state.benchmark.history].slice(0, 8),
        }
      : state.benchmark,
    npc: {
      ...state.npc,
      state:
        resultStatus === 'not_found' ? 'no_path' : currentPath.length <= 1 ? 'arrived' : 'moving',
      pathState: {
        currentPath,
        currentPathIndex: Math.max(0, currentPathIndex),
        lastCalculatedAtTick: state.tick,
        needsRecalculation: false,
        resultStatus,
      },
    },
  };
}

function resetToPreset(presetId: string): SimulationState {
  return createInitialState(presetId);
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
    case 'TICK_SIMULATION': {
      const tickedState = { ...state, tick: state.tick + 1 };
      const pathReadyState =
        tickedState.npc.pathState.needsRecalculation && tickedState.pathfinding.autoRecalculate
          ? applyPathResult(tickedState)
          : tickedState;

      if (!pathReadyState.isRunning) {
        return pathReadyState;
      }

      const npc = advanceNpcOnPath(pathReadyState.npc, pathReadyState.world);
      return {
        ...pathReadyState,
        isRunning: npc.state !== 'arrived' && npc.state !== 'no_path',
        npc,
      };
    }
    case 'RECALCULATE_PATH':
      return applyPathResult(state);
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

      return state.pathfinding.autoRecalculate ? applyPathResult(movedState) : movedState;
    }
    case 'SET_NPC_SPEED':
      return {
        ...state,
        npc: {
          ...state.npc,
          movementSpeed: Math.max(1, Math.min(3, Math.round(action.payload))),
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
      return state.pathfinding.autoRecalculate ? applyPathResult(nextState) : nextState;
    }
    case 'SET_DIAGONAL_MODE': {
      const diagonal =
        action.payload === 'none'
          ? ({ allowed: false } as const)
          : ({
              allowed: true,
              cornerCutting: action.payload,
              diagonalMultiplier: Math.SQRT2,
            } as const);
      const nextState = {
        ...state,
        pathfinding: { ...state.pathfinding, diagonal },
        npc: {
          ...state.npc,
          pathState: { ...state.npc.pathState, needsRecalculation: true },
        },
      };
      return state.pathfinding.autoRecalculate ? applyPathResult(nextState) : nextState;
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
    case 'SET_SELECTED_TERRAIN':
      return { ...state, selectedTerrain: action.payload };
    case 'SET_INTERACTION_MODE':
      return { ...state, interactionMode: action.payload };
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

      return state.pathfinding.autoRecalculate ? applyPathResult(nextState) : nextState;
    }
    case 'LOAD_MAP_PRESET':
      return resetToPreset(action.payload);
    default:
      return state;
  }
}
