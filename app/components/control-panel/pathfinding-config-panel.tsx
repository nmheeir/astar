import { ActivityIcon, EyeIcon } from 'lucide-react';
import { Switch } from '~/components/ui/switch';
import { useSimulationContext } from '~/simulation/simulation-context';
import type { HeuristicName } from '~/pathfinding/heuristics';

const heuristicOptions: HeuristicName[] = ['manhattan', 'euclidean', 'octile', 'chebyshev'];

export function PathfindingConfigPanel() {
  const { state, dispatch } = useSimulationContext();
  const diagonalMode = state.pathfinding.diagonal.allowed
    ? state.pathfinding.diagonal.cornerCutting
    : 'none';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-slate-950">A* Configuration</h2>

      <label className="mb-3 block text-sm font-medium text-slate-700">
        Heuristic
        <select
          className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
          value={state.pathfinding.heuristicName}
          onChange={(event) =>
            dispatch({ type: 'SET_HEURISTIC', payload: event.currentTarget.value as HeuristicName })
          }
        >
          {heuristicOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <label className="mb-4 block text-sm font-medium text-slate-700">
        Diagonal movement
        <select
          className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
          value={diagonalMode}
          onChange={(event) =>
            dispatch({
              type: 'SET_DIAGONAL_MODE',
              payload: event.currentTarget.value as 'none' | 'strict' | 'lax',
            })
          }
        >
          <option value="none">None</option>
          <option value="strict">Strict</option>
          <option value="lax">Permissive</option>
        </select>
      </label>

      <div className="space-y-3 text-sm">
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-700">
            <ActivityIcon className="size-4" />
            Auto recalculation
          </span>
          <Switch
            checked={state.pathfinding.autoRecalculate}
            onCheckedChange={(checked) =>
              dispatch({ type: 'SET_AUTO_RECALCULATE', payload: checked })
            }
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-700">
            <EyeIcon className="size-4" />
            A* debug overlay
          </span>
          <Switch
            checked={state.pathfinding.showDebugOverlay}
            onCheckedChange={(checked) => dispatch({ type: 'SET_DEBUG_OVERLAY', payload: checked })}
          />
        </label>
      </div>
    </section>
  );
}
