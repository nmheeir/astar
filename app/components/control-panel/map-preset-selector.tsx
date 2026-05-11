import { MapIcon } from 'lucide-react';
import { mapPresets } from '~/simulation/map-presets';
import { useSimulationContext } from '~/simulation/simulation-context';

export function MapPresetSelector() {
  const { state, dispatch } = useSimulationContext();
  const activePreset = mapPresets.find((preset) => preset.id === state.world.presetId);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-950">
        <MapIcon className="size-4" />
        Map Preset
      </h2>
      <select
        className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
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
      </select>
      <p className="mt-2 text-xs text-slate-500">{activePreset?.description}</p>
    </section>
  );
}
