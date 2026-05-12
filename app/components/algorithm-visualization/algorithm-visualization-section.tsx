import { useEffect, useMemo, useReducer } from 'react';
import { VisualizationControls } from '~/components/algorithm-visualization/visualization-controls';
import { VisualizationGrid } from '~/components/algorithm-visualization/visualization-grid';
import { VisualizationInfoPanel } from '~/components/algorithm-visualization/visualization-info-panel';
import { VisualizationLegend } from '~/components/algorithm-visualization/visualization-legend';
import { useSimulationContext } from '~/simulation/simulation-context';
import { terrainToWeightGrid } from '~/world/grid-utils';
import {
  initialVisualizationState,
  visualizationReducer,
} from '~/visualization/visualization-reducer';
import type { VisualizationRequest } from '~/visualization/visualization-types';

export function AlgorithmVisualizationSection() {
  const { state: simulationState } = useSimulationContext();
  const [state, dispatch] = useReducer(visualizationReducer, initialVisualizationState);
  const { world, npc, target, pathfinding } = simulationState;

  const request: VisualizationRequest = useMemo(
    () => ({
      algorithm: state.algorithm,
      grid: terrainToWeightGrid(world),
      start: npc.position,
      goal: target.position,
      heuristicName: pathfinding.heuristicName,
      diagonal: pathfinding.diagonal,
    }),
    [
      state.algorithm,
      world,
      npc.position,
      target.position,
      pathfinding.heuristicName,
      pathfinding.diagonal,
    ]
  );
  const runKey = useMemo(() => createRunKey(request), [request]);
  const currentStep = state.steps[state.currentStepIndex];
  const isStale = state.steps.length > 0 && state.lastRunKey !== runKey;

  useEffect(() => {
    if (!state.isPlaying) {
      return;
    }

    const id = window.setInterval(
      () => dispatch({ type: 'NEXT_VISUALIZATION_STEP' }),
      state.speedMs
    );
    return () => window.clearInterval(id);
  }, [state.isPlaying, state.speedMs]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-8 lg:px-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-950">Algorithm Visualization</h2>
            <p className="mt-1 text-sm text-slate-600">
              Watch A* and Dijkstra search the current NPC map step by step.
            </p>
          </div>
          {isStale && (
            <span className="rounded-md bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              Current map changed
            </span>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex min-w-0 flex-col gap-3">
            <VisualizationGrid
              world={world}
              start={npc.position}
              goal={target.position}
              step={currentStep}
            />
            <VisualizationLegend />
          </div>

          <div className="flex flex-col gap-3">
            <VisualizationControls
              state={state}
              dispatch={dispatch}
              request={request}
              runKey={runKey}
              isStale={isStale}
            />
            <VisualizationInfoPanel
              algorithm={state.algorithm}
              step={currentStep}
              stepCount={state.steps.length}
              currentStepIndex={state.currentStepIndex}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function createRunKey(request: VisualizationRequest): string {
  return JSON.stringify({
    algorithm: request.algorithm,
    grid: request.grid,
    start: request.start,
    goal: request.goal,
    heuristicName: request.heuristicName,
    diagonal: request.diagonal,
  });
}
