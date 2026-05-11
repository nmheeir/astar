import { ActivityIcon, EyeIcon, FootprintsIcon } from 'lucide-react';
import { Switch } from '~/components/ui/switch';
import { Input } from '~/components/ui/input';
import { useSimulationContext } from '~/simulation/simulation-context';
import type { HeuristicName } from '~/pathfinding/heuristics';

const heuristicOptions: HeuristicName[] = ['manhattan', 'euclidean', 'octile', 'chebyshev'];

export function PathfindingConfigPanel() {
  const { state, dispatch } = useSimulationContext();
  const diagonalMode = state.pathfinding.diagonal.allowed
    ? state.pathfinding.diagonal.cornerCutting
    : 'none';
  const diagonalMultiplier = state.pathfinding.diagonal.allowed
    ? state.pathfinding.diagonal.diagonalMultiplier
    : Math.SQRT2;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-slate-950">Pathfinding AI</h2>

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

      <div className="mb-4 grid grid-cols-1 gap-3">
        <SliderField
          label="G-Weight: cost from NPC"
          value={state.pathfinding.weights.gWeight}
          min={0}
          max={3}
          step={0.1}
          onChange={(value) => dispatch({ type: 'SET_G_WEIGHT', payload: value })}
        />
        <SliderField
          label="H-Weight: heuristic to target"
          value={state.pathfinding.weights.hWeight}
          min={0}
          max={3}
          step={0.1}
          onChange={(value) => dispatch({ type: 'SET_H_WEIGHT', payload: value })}
        />
        <SliderField
          label="Diagonal cost multiplier"
          value={diagonalMultiplier}
          min={1}
          max={2}
          step={0.01}
          disabled={!state.pathfinding.diagonal.allowed}
          onChange={(value) => dispatch({ type: 'SET_DIAGONAL_MULTIPLIER', payload: value })}
        />
      </div>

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
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-700">
            <FootprintsIcon className="size-4" />
            Movement trail
          </span>
          <Switch
            checked={state.showMovementTrail}
            onCheckedChange={(checked) =>
              dispatch({ type: 'SET_MOVEMENT_TRAIL', payload: checked })
            }
          />
        </label>
      </div>
    </section>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-sm text-slate-700">
      <span className="mb-1 flex items-center justify-between gap-3 font-medium">
        <span>{label}</span>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs tabular-nums text-slate-700">
          {value.toFixed(step < 0.1 ? 2 : 1)}
        </span>
      </span>
      <Input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  );
}
