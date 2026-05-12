import { PauseIcon, PlayIcon, RotateCcwIcon, RouteIcon, SkipForwardIcon } from 'lucide-react';
import type { Dispatch } from 'react';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import type {
  VisualizationAction,
  VisualizationAlgorithm,
  VisualizationRequest,
  VisualizationState,
} from '~/visualization/visualization-types';

export function VisualizationControls({
  state,
  dispatch,
  request,
  runKey,
  isStale,
}: {
  state: VisualizationState;
  dispatch: Dispatch<VisualizationAction>;
  request: VisualizationRequest;
  runKey: string;
  isStale: boolean;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-950">Playback Controls</h3>
          <p className="text-xs text-slate-500">
            {isStale ? 'Map changed. Run again to refresh steps.' : 'Step through the search.'}
          </p>
        </div>
        <select
          className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm"
          value={state.algorithm}
          onChange={(event) =>
            dispatch({
              type: 'SET_VISUALIZATION_ALGORITHM',
              payload: event.currentTarget.value as VisualizationAlgorithm,
            })
          }
        >
          <option value="astar">A*</option>
          <option value="dijkstra">Dijkstra</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          onClick={() =>
            dispatch({
              type: 'RUN_VISUALIZATION',
              payload: { request, runKey },
            })
          }
        >
          <RouteIcon />
          Run
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={state.steps.length === 0}
          onClick={() =>
            dispatch({ type: state.isPlaying ? 'PAUSE_VISUALIZATION' : 'PLAY_VISUALIZATION' })
          }
        >
          {state.isPlaying ? <PauseIcon /> : <PlayIcon />}
          {state.isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={state.steps.length === 0}
          onClick={() => dispatch({ type: 'RESET_VISUALIZATION' })}
        >
          <RotateCcwIcon />
          Reset
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={state.steps.length === 0}
          onClick={() => dispatch({ type: 'JUMP_TO_FINAL_STEP' })}
        >
          <SkipForwardIcon />
          Final
        </Button>
      </div>

      <label className="mt-4 block text-sm text-slate-700">
        <span className="mb-1 flex items-center justify-between">
          <span className="font-medium">Animation speed</span>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{state.speedMs} ms</span>
        </span>
        <Input
          type="range"
          min={100}
          max={1200}
          step={50}
          value={state.speedMs}
          onChange={(event) =>
            dispatch({
              type: 'SET_VISUALIZATION_SPEED',
              payload: Number(event.currentTarget.value),
            })
          }
        />
      </label>

      {state.steps.length > 0 && (
        <label className="mt-4 block text-sm text-slate-700">
          <span className="mb-1 flex items-center justify-between">
            <span className="font-medium">Step</span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">
              {state.currentStepIndex + 1}/{state.steps.length}
            </span>
          </span>
          <Input
            type="range"
            min={0}
            max={Math.max(0, state.steps.length - 1)}
            value={state.currentStepIndex}
            onChange={(event) =>
              dispatch({
                type: 'SET_VISUALIZATION_STEP',
                payload: Number(event.currentTarget.value),
              })
            }
          />
        </label>
      )}
    </div>
  );
}
