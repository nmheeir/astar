import { describe, expect, it } from 'vitest';
import { initialSimulationState, simulationReducer } from '~/simulation/simulation-reducer';
import { setTerrainAt } from '~/world/grid-utils';

describe('simulationReducer', () => {
  it('updates G/H weights and recalculates when auto recalculation is enabled', () => {
    const stateWithG = simulationReducer(initialSimulationState, {
      type: 'SET_G_WEIGHT',
      payload: 1.5,
    });
    const stateWithH = simulationReducer(stateWithG, {
      type: 'SET_H_WEIGHT',
      payload: 0.5,
    });

    expect(stateWithH.pathfinding.weights.gWeight).toBe(1.5);
    expect(stateWithH.pathfinding.weights.hWeight).toBe(0.5);
    expect(stateWithH.benchmark.latest?.recalculationCount).toBeGreaterThan(0);
  });

  it('updates diagonal multiplier only when diagonal movement is enabled', () => {
    const disabled = simulationReducer(initialSimulationState, {
      type: 'SET_DIAGONAL_MODE',
      payload: 'none',
    });
    const unchanged = simulationReducer(disabled, {
      type: 'SET_DIAGONAL_MULTIPLIER',
      payload: 1.8,
    });
    const enabled = simulationReducer(unchanged, {
      type: 'SET_DIAGONAL_MODE',
      payload: 'lax',
    });
    const updated = simulationReducer(enabled, {
      type: 'SET_DIAGONAL_MULTIPLIER',
      payload: 1.8,
    });

    expect(unchanged.pathfinding.diagonal.allowed).toBe(false);
    expect(updated.pathfinding.diagonal.allowed).toBe(true);
    if (updated.pathfinding.diagonal.allowed) {
      expect(updated.pathfinding.diagonal.diagonalMultiplier).toBe(1.8);
    }
  });

  it('drops NPC spawn on a passable cell and resets movement trail', () => {
    const dragging = simulationReducer(initialSimulationState, {
      type: 'START_DRAG_ENTITY',
      payload: 'npc',
    });
    const dropped = simulationReducer(dragging, {
      type: 'DROP_ENTITY',
      payload: [2, 2],
    });

    expect(dropped.npc.position).toEqual([2, 2]);
    expect(dropped.npc.spawnPosition).toEqual([2, 2]);
    expect(dropped.npc.renderPosition).toEqual({ row: 2, col: 2 });
    expect(dropped.npc.motion.trail).toEqual([[2, 2]]);
  });

  it('ignores target drops on blocked cells', () => {
    const blockedWorld = setTerrainAt(initialSimulationState.world, [2, 2], 'wall');
    const dragging = simulationReducer(
      { ...initialSimulationState, world: blockedWorld },
      {
        type: 'START_DRAG_ENTITY',
        payload: 'target',
      }
    );
    const dropped = simulationReducer(dragging, {
      type: 'DROP_ENTITY',
      payload: [2, 2],
    });

    expect(dropped.target.position).toEqual(initialSimulationState.target.position);
  });
});
