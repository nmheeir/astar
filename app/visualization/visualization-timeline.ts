import type { Pos } from '~/types/pathfinding';
import { isNullOrUndefined } from '~/utils/helpers';
import { parsePos, stringifyPos } from '~/utils/grid-helpers';
import type { CostData } from '~/visualization/visualization-types';

export function reconstructVisualizationPath(
  prev: Map<string, string>,
  start: Pos,
  goal: Pos
): Pos[] {
  const startKey = stringifyPos(...start);
  let current: string | undefined = stringifyPos(...goal);
  const path: string[] = [];

  while (!isNullOrUndefined(current)) {
    path.push(current);
    if (current === startKey) {
      break;
    }
    current = prev.get(current);
  }

  if (path.at(-1) !== startKey) {
    return [];
  }

  return path.reverse().map((key) => parsePos(key) as Pos);
}

export function cloneCosts(costs: Map<string, CostData>): Record<string, CostData> {
  return Object.fromEntries(
    Array.from(costs.entries()).map(([key, value]) => [
      key,
      {
        ...value,
        parent: value.parent ? [...value.parent] : undefined,
      },
    ])
  );
}
