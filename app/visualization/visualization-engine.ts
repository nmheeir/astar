import { heuristics } from '~/pathfinding/heuristics';
import { makeNode } from '~/queue/helpers';
import { PriorityQueue } from '~/queue/priority-queue';
import type { DiagonalConfig, Pos } from '~/types/pathfinding';
import { isNodePassable, isValidGridIndex, isValidNode, stringifyPos } from '~/utils/grid-helpers';
import { isNullOrUndefined } from '~/utils/helpers';
import { cloneCosts, reconstructVisualizationPath } from '~/visualization/visualization-timeline';
import type {
  CostData,
  VisualizationNode,
  VisualizationRequest,
  VisualizationStep,
} from '~/visualization/visualization-types';

const fourDirection = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const diagonals = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export function buildVisualizationSteps(request: VisualizationRequest): VisualizationStep[] {
  const heuristic = heuristics[request.heuristicName];
  const hWeight = request.algorithm === 'dijkstra' ? 0 : 1;
  const steps: VisualizationStep[] = [];

  if (!isValidNode(request.grid, request.start[0], request.start[1])) {
    return steps;
  }

  if (!isValidNode(request.grid, request.goal[0], request.goal[1])) {
    return steps;
  }

  const openSet = new PriorityQueue<VisualizationNode>((a, b) => a.priority - b.priority);
  const closed = new Map<string, VisualizationNode>();
  const costs = new Map<string, CostData>();
  const prev = new Map<string, string>();
  const bestCosts = request.grid.map((row) => row.map(() => Infinity));
  const startH = hWeight * heuristic(request.start, request.goal);
  const startG = request.grid[request.start[0]][request.start[1]];
  const startNode: VisualizationNode = {
    pos: [...request.start],
    gCost: startG,
    hCost: startH,
    fCost: startG + startH,
  };

  bestCosts[request.start[0]][request.start[1]] = startG;
  costs.set(stringifyPos(...request.start), {
    g: startG,
    h: startH,
    f: startG + startH,
  });
  openSet.enqueue(makeNode(startNode, startNode.fCost, stringifyPos(...request.start)));

  while (!openSet.isEmpty()) {
    const selected = openSet.dequeue();
    if (isNullOrUndefined(selected)) {
      break;
    }

    const current = selected.value;
    const currentKey = stringifyPos(...current.pos);
    const pathToCurrent = reconstructVisualizationPath(prev, request.start, current.pos);

    pushStep(steps, 'select_current', current, [], [], openSet, closed, costs, pathToCurrent, null);

    if (closed.has(currentKey)) {
      continue;
    }

    closed.set(currentKey, current);
    pushStep(steps, 'mark_visited', current, [], [], openSet, closed, costs, pathToCurrent, null);

    if (current.pos[0] === request.goal[0] && current.pos[1] === request.goal[1]) {
      const path = reconstructVisualizationPath(prev, request.start, request.goal);
      pushStep(steps, 'final_path', current, [], [], openSet, closed, costs, path, current.gCost);
      return steps;
    }

    const neighbors = getNeighbors(request.grid, current.pos, request.diagonal);
    pushStep(
      steps,
      'expand_neighbors',
      current,
      neighbors,
      [],
      openSet,
      closed,
      costs,
      pathToCurrent,
      null
    );

    const updatedNodes: Pos[] = [];

    for (const neighbor of neighbors) {
      const neighborKey = stringifyPos(...neighbor);

      if (closed.has(neighborKey)) {
        continue;
      }

      const isDiagonal =
        Math.abs(neighbor[0] - current.pos[0]) === 1 &&
        Math.abs(neighbor[1] - current.pos[1]) === 1;
      const multiplier =
        request.diagonal.allowed && isDiagonal ? request.diagonal.diagonalMultiplier : 1;
      const neighborG = current.gCost + request.grid[neighbor[0]][neighbor[1]] * multiplier;

      if (neighborG >= bestCosts[neighbor[0]][neighbor[1]]) {
        continue;
      }

      const h = hWeight * heuristic(neighbor, request.goal);
      const f = neighborG + h;
      const node: VisualizationNode = {
        pos: [...neighbor],
        gCost: neighborG,
        hCost: h,
        fCost: f,
      };

      bestCosts[neighbor[0]][neighbor[1]] = neighborG;
      prev.set(neighborKey, stringifyPos(...current.pos));
      costs.set(neighborKey, {
        g: neighborG,
        h,
        f,
        parent: [...current.pos],
      });
      updatedNodes.push([...neighbor]);

      if (openSet.contains(neighborKey)) {
        openSet.updateNode(makeNode(node, f, neighborKey));
      } else {
        openSet.enqueue(makeNode(node, f, neighborKey));
      }
    }

    pushStep(
      steps,
      'update_cost',
      current,
      neighbors,
      updatedNodes,
      openSet,
      closed,
      costs,
      pathToCurrent,
      null
    );
  }

  pushStep(steps, 'final_path', null, [], [], openSet, closed, costs, [], null);
  return steps;
}

function pushStep(
  steps: VisualizationStep[],
  phase: VisualizationStep['phase'],
  currentNode: VisualizationNode | null,
  expandedNeighbors: Pos[],
  updatedNodes: Pos[],
  openSet: PriorityQueue<VisualizationNode>,
  closed: Map<string, VisualizationNode>,
  costs: Map<string, CostData>,
  path: Pos[],
  totalPathCost: number | null
) {
  steps.push({
    stepIndex: steps.length,
    phase,
    currentNode,
    expandedNeighbors,
    updatedNodes,
    openSet: openSet.toArray().map((node) => node.value),
    closedSet: Array.from(closed.values()),
    path,
    costs: cloneCosts(costs),
    totalPathCost,
  });
}

function getNeighbors(grid: number[][], pos: Pos, diagonal: DiagonalConfig): Pos[] {
  const deltas = diagonal.allowed ? [...fourDirection, ...diagonals] : fourDirection;
  const neighbors: Pos[] = [];

  for (const [rowDelta, colDelta] of deltas) {
    const neighbor: Pos = [pos[0] + rowDelta, pos[1] + colDelta];
    const isDiagonal = Math.abs(rowDelta) === 1 && Math.abs(colDelta) === 1;

    if (!isValidNode(grid, neighbor[0], neighbor[1])) {
      continue;
    }

    if (isDiagonal && !canMoveDiagonally(grid, pos, rowDelta, colDelta, diagonal)) {
      continue;
    }

    neighbors.push(neighbor);
  }

  return neighbors;
}

function canMoveDiagonally(
  grid: number[][],
  pos: Pos,
  rowDelta: number,
  colDelta: number,
  diagonal: DiagonalConfig
): boolean {
  if (!diagonal.allowed) {
    return false;
  }

  const sideA = isValidGridIndex(grid, pos[0] + rowDelta, pos[1])
    ? grid[pos[0] + rowDelta][pos[1]]
    : undefined;
  const sideB = isValidGridIndex(grid, pos[0], pos[1] + colDelta)
    ? grid[pos[0]][pos[1] + colDelta]
    : undefined;

  if (isNullOrUndefined(sideA) && isNullOrUndefined(sideB)) {
    return false;
  }

  const sideAIsWall = !isNullOrUndefined(sideA) && !isNodePassable(sideA);
  const sideBIsWall = !isNullOrUndefined(sideB) && !isNodePassable(sideB);

  return diagonal.cornerCutting === 'lax'
    ? !(sideAIsWall && sideBIsWall)
    : !(sideAIsWall || sideBIsWall);
}
