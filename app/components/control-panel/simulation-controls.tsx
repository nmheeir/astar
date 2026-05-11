import { PauseIcon, PlayIcon, RotateCcwIcon, RouteIcon, StepForwardIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { useSimulationContext } from '~/simulation/simulation-context';

export function SimulationControls() {
  const { state, dispatch } = useSimulationContext();

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Simulation</h2>
          <p className="text-xs text-slate-500">Run the NPC along the current A* path.</p>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
          {state.npc.state}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          onClick={() =>
            dispatch({ type: state.isRunning ? 'PAUSE_SIMULATION' : 'START_SIMULATION' })
          }
        >
          {state.isRunning ? <PauseIcon /> : <PlayIcon />}
          {state.isRunning ? 'Pause' : 'Start'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => dispatch({ type: 'TICK_SIMULATION' })}
        >
          <StepForwardIcon />
          Step
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => dispatch({ type: 'RECALCULATE_PATH' })}
        >
          <RouteIcon />
          Repath
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => dispatch({ type: 'RESET_SIMULATION' })}
        >
          <RotateCcwIcon />
          Reset
        </Button>
      </div>
    </section>
  );
}
