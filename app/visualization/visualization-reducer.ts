import { buildVisualizationSteps } from '~/visualization/visualization-engine';
import type { VisualizationAction, VisualizationState } from '~/visualization/visualization-types';

export const initialVisualizationState: VisualizationState = {
  algorithm: 'astar',
  steps: [],
  currentStepIndex: 0,
  isPlaying: false,
  speedMs: 350,
  lastRunKey: null,
};

export function visualizationReducer(
  state: VisualizationState,
  action: VisualizationAction
): VisualizationState {
  switch (action.type) {
    case 'RUN_VISUALIZATION': {
      const steps = buildVisualizationSteps(action.payload.request);
      return {
        ...state,
        algorithm: action.payload.request.algorithm,
        steps,
        currentStepIndex: 0,
        isPlaying: false,
        lastRunKey: action.payload.runKey,
      };
    }
    case 'PLAY_VISUALIZATION':
      return state.steps.length === 0 ? state : { ...state, isPlaying: true };
    case 'PAUSE_VISUALIZATION':
      return { ...state, isPlaying: false };
    case 'RESET_VISUALIZATION':
      return { ...state, currentStepIndex: 0, isPlaying: false };
    case 'SET_VISUALIZATION_STEP':
      return {
        ...state,
        currentStepIndex: clampIndex(action.payload, state.steps.length),
        isPlaying: false,
      };
    case 'NEXT_VISUALIZATION_STEP': {
      const nextIndex = clampIndex(state.currentStepIndex + 1, state.steps.length);
      return {
        ...state,
        currentStepIndex: nextIndex,
        isPlaying: nextIndex < state.steps.length - 1 && state.isPlaying,
      };
    }
    case 'JUMP_TO_FINAL_STEP':
      return {
        ...state,
        currentStepIndex: Math.max(0, state.steps.length - 1),
        isPlaying: false,
      };
    case 'SET_VISUALIZATION_SPEED':
      return {
        ...state,
        speedMs: Math.max(100, Math.min(1200, action.payload)),
      };
    case 'SET_VISUALIZATION_ALGORITHM':
      return {
        ...state,
        algorithm: action.payload,
        steps: [],
        currentStepIndex: 0,
        isPlaying: false,
        lastRunKey: null,
      };
    default:
      return state;
  }
}

function clampIndex(index: number, length: number): number {
  if (length === 0) {
    return 0;
  }
  return Math.max(0, Math.min(index, length - 1));
}
