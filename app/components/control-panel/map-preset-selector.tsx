import { MapIcon, ShuffleIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { mapPresets } from '~/simulation/map-presets';
import { useSimulationContext } from '~/simulation/simulation-context';

export function MapPresetSelector() {
  const { state, dispatch } = useSimulationContext();
  const activePreset = mapPresets.find((preset) => preset.id === state.world.presetId);
  const description =
    activePreset?.description ?? 'Generated terrain with a guaranteed route from NPC to target.';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-950">
        <MapIcon className="size-4" />
        Map Preset
      </h2>
      <div className="flex gap-2">
        <select
          className="h-9 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 text-sm"
          value={state.world.presetId}
          onChange={(event) =>
            dispatch({ type: 'LOAD_MAP_PRESET', payload: event.currentTarget.value })
          }
        >
          {mapPresets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
          {state.world.presetId === 'random-map' && <option value="random-map">Random Map</option>}
        </select>
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Randomize map"
          title="Randomize map"
          onClick={() => dispatch({ type: 'RANDOMIZE_MAP' })}
        >
          <ShuffleIcon className="size-4" />
        </Button>
      </div>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </section>
  );
}
