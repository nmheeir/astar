import type { Pos } from '~/types/pathfinding';
import { cn } from '~/lib/utils';
import type { TerrainCell as TerrainCellType } from '~/world/terrain-types';
import { terrainDefinitions } from '~/world/terrain-types';
import { TargetMarker } from '~/components/simulation/target-marker';

const terrainClasses: Record<TerrainCellType['terrainType'], string> = {
  plain: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200',
  forest: 'bg-green-200 hover:bg-green-300 border-green-400',
  water: 'bg-sky-200 hover:bg-sky-300 border-sky-400',
  mountain: 'bg-stone-300 hover:bg-stone-400 border-stone-500',
  wall: 'bg-slate-800 hover:bg-slate-700 border-slate-950',
};

export function TerrainCell({
  cell,
  isNpc,
  isTarget,
  isPath,
  isVisited,
  isFrontier,
  isTrail,
  onInteract,
  onEntityDragStart,
}: {
  cell: TerrainCellType;
  isNpc: boolean;
  isTarget: boolean;
  isPath: boolean;
  isVisited: boolean;
  isFrontier: boolean;
  isTrail: boolean;
  onInteract: (pos: Pos) => void;
  onEntityDragStart: (entity: 'target') => void;
}) {
  const terrain = terrainDefinitions[cell.terrainType];

  return (
    <button
      type="button"
      className={cn(
        'relative aspect-square min-w-0 rounded-md border text-[10px] transition-transform hover:z-10 hover:scale-105 focus-visible:ring-2 focus-visible:ring-cyan-500',
        terrainClasses[cell.terrainType],
        isVisited && 'shadow-[inset_0_0_0_2px_rgba(14,165,233,0.45)]',
        isFrontier && 'shadow-[inset_0_0_0_2px_rgba(245,158,11,0.7)]',
        isPath && 'ring-2 ring-amber-400 ring-offset-1',
        isTrail &&
          'after:absolute after:left-1/2 after:top-1/2 after:size-2 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:bg-cyan-500/60'
      )}
      aria-label={`${terrain.label} at row ${cell.pos[0]} column ${cell.pos[1]}`}
      onPointerUp={() => onInteract(cell.pos)}
    >
      {!isNpc && !isTarget && cell.passable && cell.movementCost > 1 && (
        <span className="absolute bottom-0.5 right-1 font-semibold text-slate-700">
          {cell.movementCost}
        </span>
      )}
      {isTarget && (
        <TargetMarker
          label="Target position"
          onPointerDown={(event) => {
            event.stopPropagation();
            onEntityDragStart('target');
          }}
        />
      )}
    </button>
  );
}
