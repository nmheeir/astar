import { cn } from '~/lib/utils';
import type { Pos } from '~/types/pathfinding';
import { stringifyPos } from '~/utils/grid-helpers';
import type { TerrainCell } from '~/world/terrain-types';
import type { VisualizationStep } from '~/visualization/visualization-types';

export function VisualizationCell({
  cell,
  start,
  goal,
  step,
  traversalOrder,
}: {
  cell: TerrainCell;
  start: Pos;
  goal: Pos;
  step: VisualizationStep | undefined;
  traversalOrder: Map<string, number>;
}) {
  const key = stringifyPos(...cell.pos);
  const isStart = key === stringifyPos(...start);
  const isGoal = key === stringifyPos(...goal);
  const isCurrent = step?.currentNode ? key === stringifyPos(...step.currentNode.pos) : false;
  const isOpen = step?.openSet.some((node) => stringifyPos(...node.pos) === key) ?? false;
  const isClosed = step?.closedSet.some((node) => stringifyPos(...node.pos) === key) ?? false;
  const isExpanded = step?.expandedNeighbors.some((pos) => stringifyPos(...pos) === key) ?? false;
  const isUpdated = step?.updatedNodes.some((pos) => stringifyPos(...pos) === key) ?? false;
  const isPath = step?.path.some((pos) => stringifyPos(...pos) === key) ?? false;
  const order = traversalOrder.get(key);

  return (
    <div
      className={cn(
        'relative aspect-square rounded-sm border text-[10px] transition-colors',
        cell.passable ? 'border-slate-200 bg-white' : 'border-slate-950 bg-slate-800',
        isOpen && 'border-amber-400 bg-amber-50 shadow-[inset_0_0_0_2px_rgba(251,191,36,0.65)]',
        isClosed && 'border-cyan-400 bg-cyan-100',
        isExpanded && 'border-orange-500 bg-orange-100',
        isUpdated && 'border-emerald-500 bg-emerald-100',
        isPath && 'border-yellow-500 bg-yellow-200 shadow-[inset_0_0_0_2px_rgba(234,179,8,0.85)]',
        isCurrent && 'z-10 ring-2 ring-purple-600 ring-offset-1',
        isStart && 'bg-blue-500 text-white',
        isGoal && 'bg-rose-500 text-white'
      )}
      title={`${cell.pos[0]}, ${cell.pos[1]}`}
    >
      {isStart && (
        <span className="absolute inset-0 flex items-center justify-center font-bold">S</span>
      )}
      {isGoal && (
        <span className="absolute inset-0 flex items-center justify-center font-bold">G</span>
      )}
      {!isStart && !isGoal && cell.passable && typeof order === 'number' && (
        <span className="absolute left-0.5 top-0.5 rounded bg-white/75 px-1 font-medium text-slate-700">
          {order}
        </span>
      )}
      {!isStart && !isGoal && cell.passable && cell.movementCost > 1 && (
        <span className="absolute bottom-0.5 right-0.5 text-[9px] font-semibold text-slate-600">
          {cell.movementCost}
        </span>
      )}
    </div>
  );
}
