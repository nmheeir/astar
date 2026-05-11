import { GaugeIcon, MousePointer2Icon, PaintbrushIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { useSimulationContext } from '~/simulation/simulation-context';
import { terrainDefinitions, type TerrainType } from '~/world/terrain-types';
import { cn } from '~/lib/utils';

const terrainOptions: TerrainType[] = ['plain', 'forest', 'water', 'mountain', 'wall'];

export function NpcConfigPanel() {
  const { state, dispatch } = useSimulationContext();

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-slate-950">NPC & Map Tools</h2>

      <label className="mb-4 block text-sm text-slate-700">
        <span className="mb-1 flex items-center gap-2 font-medium">
          <GaugeIcon className="size-4" />
          NPC speed
        </span>
        <Input
          type="range"
          min={1}
          max={3}
          value={state.npc.movementSpeed}
          onChange={(event) =>
            dispatch({ type: 'SET_NPC_SPEED', payload: Number(event.currentTarget.value) })
          }
        />
        <span className="text-xs text-slate-500">{state.npc.movementSpeed} cell per tick</span>
      </label>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant={state.interactionMode === 'move_target' ? 'default' : 'outline'}
          onClick={() => dispatch({ type: 'SET_INTERACTION_MODE', payload: 'move_target' })}
        >
          <MousePointer2Icon />
          Target
        </Button>
        <Button
          type="button"
          variant={state.interactionMode === 'paint_terrain' ? 'default' : 'outline'}
          onClick={() => dispatch({ type: 'SET_INTERACTION_MODE', payload: 'paint_terrain' })}
        >
          <PaintbrushIcon />
          Paint
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {terrainOptions.map((terrainType) => (
          <Button
            key={terrainType}
            type="button"
            variant="outline"
            className={cn(
              'justify-start',
              state.selectedTerrain === terrainType && 'border-slate-950 bg-slate-100'
            )}
            onClick={() => {
              dispatch({ type: 'SET_SELECTED_TERRAIN', payload: terrainType });
              dispatch({ type: 'SET_INTERACTION_MODE', payload: 'paint_terrain' });
            }}
          >
            <span
              className={cn(
                'size-3 rounded-sm border',
                terrainType === 'plain' && 'bg-emerald-50',
                terrainType === 'forest' && 'bg-green-200',
                terrainType === 'water' && 'bg-sky-200',
                terrainType === 'mountain' && 'bg-stone-300',
                terrainType === 'wall' && 'bg-slate-800'
              )}
            />
            {terrainDefinitions[terrainType].label}
          </Button>
        ))}
      </div>
    </section>
  );
}
