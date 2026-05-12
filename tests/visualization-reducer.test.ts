import { describe, expect, it } from 'vitest';
import {
  initialVisualizationState,
  visualizationReducer,
} from '~/visualization/visualization-reducer';

const request = {
  algorithm: 'astar' as const,
  grid: [
    [1, 1, 1],
    [1, 1, 1],
    [1, 1, 1],
  ],
  start: [0, 0] as [number, number],
  goal: [2, 2] as [number, number],
  heuristicName: 'manhattan' as const,
  diagonal: { allowed: false } as const,
};

describe('visualizationReducer', () => {
  it('runs visualization and resets playback state', () => {
    const state = visualizationReducer(initialVisualizationState, {
      type: 'RUN_VISUALIZATION',
      payload: { request, runKey: 'run-1' },
    });

    expect(state.steps.length).toBeGreaterThan(0);
    expect(state.currentStepIndex).toBe(0);
    expect(state.isPlaying).toBe(false);
    expect(state.lastRunKey).toBe('run-1');
  });

  it('plays, pauses, and resets visualization', () => {
    const withSteps = visualizationReducer(initialVisualizationState, {
      type: 'RUN_VISUALIZATION',
      payload: { request, runKey: 'run-1' },
    });
    const playing = visualizationReducer(withSteps, { type: 'PLAY_VISUALIZATION' });
    const advanced = visualizationReducer(playing, { type: 'NEXT_VISUALIZATION_STEP' });
    const paused = visualizationReducer(advanced, { type: 'PAUSE_VISUALIZATION' });
    const reset = visualizationReducer(paused, { type: 'RESET_VISUALIZATION' });

    expect(playing.isPlaying).toBe(true);
    expect(advanced.currentStepIndex).toBe(1);
    expect(paused.isPlaying).toBe(false);
    expect(reset.currentStepIndex).toBe(0);
  });

  it('clamps speed and step index', () => {
    const withSteps = visualizationReducer(initialVisualizationState, {
      type: 'RUN_VISUALIZATION',
      payload: { request, runKey: 'run-1' },
    });
    const fast = visualizationReducer(withSteps, {
      type: 'SET_VISUALIZATION_SPEED',
      payload: 10,
    });
    const slow = visualizationReducer(fast, {
      type: 'SET_VISUALIZATION_SPEED',
      payload: 5000,
    });
    const outOfRange = visualizationReducer(slow, {
      type: 'SET_VISUALIZATION_STEP',
      payload: 999,
    });

    expect(fast.speedMs).toBe(100);
    expect(slow.speedMs).toBe(1200);
    expect(outOfRange.currentStepIndex).toBe(outOfRange.steps.length - 1);
  });

  it('clears stale steps when switching algorithm', () => {
    const withSteps = visualizationReducer(initialVisualizationState, {
      type: 'RUN_VISUALIZATION',
      payload: { request, runKey: 'run-1' },
    });
    const switched = visualizationReducer(withSteps, {
      type: 'SET_VISUALIZATION_ALGORITHM',
      payload: 'dijkstra',
    });

    expect(switched.algorithm).toBe('dijkstra');
    expect(switched.steps).toEqual([]);
    expect(switched.lastRunKey).toBeNull();
  });
});
