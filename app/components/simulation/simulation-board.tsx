import { useMemo } from 'react';
import { PathOverlay } from '~/components/simulation/path-overlay';
import { TerrainCell } from '~/components/simulation/terrain-cell';
import { useSimulationContext } from '~/simulation/simulation-context';
import { isSamePos, stringifyPos } from '~/utils/grid-helpers';

export function SimulationBoard() {
  const { state, dispatch } = useSimulationContext();
  const { world, npc, target, debugData, pathfinding } = state;

  const pathSet = useMemo(
    () => new Set(npc.pathState.currentPath.map((pos) => stringifyPos(...pos))),
    [npc.pathState.currentPath]
  );
  const visitedSet = useMemo(
    () =>
      new Set(
        pathfinding.showDebugOverlay && debugData
          ? debugData.visitedOrder.map((node) => stringifyPos(...node.pos))
          : []
      ),
    [debugData, pathfinding.showDebugOverlay]
  );
  const frontierSet = useMemo(() => {
    if (!pathfinding.showDebugOverlay || !debugData || debugData.frontier.length === 0) {
      return new Set<string>();
    }

    return new Set(debugData.frontier.at(-1)?.map((node) => stringifyPos(...node.pos)) ?? []);
  }, [debugData, pathfinding.showDebugOverlay]);

  function interact(pos: [number, number]) {
    dispatch({
      type: state.interactionMode === 'move_target' ? 'MOVE_TARGET' : 'PAINT_TERRAIN',
      payload: pos,
    });
  }

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">
            NPC Navigation Simulation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            A* path planning for a tile-based 2D game character.
          </p>
        </div>
        <div className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700">
          Tick <strong>{state.tick}</strong>
        </div>
      </div>

      <div
        className="grid w-full max-w-[min(78vh,720px)] gap-1 self-center rounded-lg border border-slate-300 bg-slate-100 p-2 shadow-sm"
        style={{ gridTemplateColumns: `repeat(${world.cols}, minmax(0, 1fr))` }}
      >
        {world.cells.flatMap((row) =>
          row.map((cell) => {
            const key = stringifyPos(...cell.pos);
            return (
              <TerrainCell
                key={key}
                cell={cell}
                isNpc={isSamePos(cell.pos, npc.position)}
                isTarget={isSamePos(cell.pos, target.position)}
                isPath={pathSet.has(key)}
                isVisited={visitedSet.has(key)}
                isFrontier={frontierSet.has(key)}
                onInteract={interact}
              />
            );
          })
        )}
      </div>

      <PathOverlay
        pathLength={npc.pathState.currentPath.length}
        status={npc.pathState.resultStatus}
        debugEnabled={pathfinding.showDebugOverlay}
      />
    </section>
  );
}
