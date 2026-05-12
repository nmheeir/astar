import { useMemo } from 'react';
import { VisualizationCell } from '~/components/algorithm-visualization/visualization-cell';
import type { Pos } from '~/types/pathfinding';
import { stringifyPos } from '~/utils/grid-helpers';
import type { WorldState } from '~/world/terrain-types';
import type { VisualizationStep } from '~/visualization/visualization-types';

export function VisualizationGrid({
  world,
  start,
  goal,
  step,
}: {
  world: WorldState;
  start: Pos;
  goal: Pos;
  step: VisualizationStep | undefined;
}) {
  const traversalOrder = useMemo(() => {
    const order = new Map<string, number>();
    step?.closedSet.forEach((node, index) => {
      order.set(stringifyPos(...node.pos), index + 1);
    });
    return order;
  }, [step]);

  return (
    <div
      className="grid w-full max-w-[min(72vh,620px)] gap-1 rounded-lg border border-slate-300 bg-slate-100 p-2 shadow-sm"
      style={{ gridTemplateColumns: `repeat(${world.cols}, minmax(0, 1fr))` }}
    >
      {world.cells.flatMap((row) =>
        row.map((cell) => (
          <VisualizationCell
            key={stringifyPos(...cell.pos)}
            cell={cell}
            start={start}
            goal={goal}
            step={step}
            traversalOrder={traversalOrder}
          />
        ))
      )}
    </div>
  );
}
