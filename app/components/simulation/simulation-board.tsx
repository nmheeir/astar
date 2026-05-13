import { useMemo, type CSSProperties } from 'react';
import { NpcLayer } from '~/components/simulation/npc-layer';
import { PathOverlay } from '~/components/simulation/path-overlay';
import { TerrainCell } from '~/components/simulation/terrain-cell';
import { useSimulationContext } from '~/simulation/simulation-context';
import { isSamePos, stringifyPos } from '~/utils/grid-helpers';

const BOARD_PADDING_REM = 0.5;
const BOARD_GAP_REM = 0.25;

function getTrackPlacement(position: number, count: number) {
  const fixedSpaceRem = BOARD_PADDING_REM * 2 + BOARD_GAP_REM * (count - 1);
  const trackPercent = 100 / count;
  const offsetPercent = (position / count) * 100;
  const offsetRem = BOARD_PADDING_REM + position * BOARD_GAP_REM - (position / count) * fixedSpaceRem;

  return {
    start: `calc(${offsetPercent}% + ${offsetRem}rem)`,
    size: `calc(${trackPercent}% - ${fixedSpaceRem / count}rem)`,
  };
}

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
  const trailSet = useMemo(
    () =>
      new Set(state.showMovementTrail ? npc.motion.trail.map((pos) => stringifyPos(...pos)) : []),
    [npc.motion.trail, state.showMovementTrail]
  );

  function interact(pos: [number, number]) {
    if (state.draggingEntity) {
      dispatch({ type: 'DROP_ENTITY', payload: pos });
      return;
    }

    dispatch({
      type: state.interactionMode === 'move_target' ? 'MOVE_TARGET' : 'PAINT_TERRAIN',
      payload: pos,
    });
  }

  const npcColumnPlacement = getTrackPlacement(npc.renderPosition.col, world.cols);
  const npcRowPlacement = getTrackPlacement(npc.renderPosition.row, world.rows);
  const npcStyle: CSSProperties = {
    top: npcRowPlacement.start,
    left: npcColumnPlacement.start,
    width: npcColumnPlacement.size,
    height: npcRowPlacement.size,
    transform: 'scale(0.78)',
  };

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
        className="relative grid w-full max-w-[min(78vh,720px)] gap-1 self-center rounded-lg border border-slate-300 bg-slate-100 p-2 shadow-sm"
        style={{ gridTemplateColumns: `repeat(${world.cols}, minmax(0, 1fr))` }}
        onPointerLeave={() => {
          if (state.draggingEntity) {
            dispatch({ type: 'CANCEL_DRAG_ENTITY' });
          }
        }}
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
                isTrail={trailSet.has(key)}
                onInteract={interact}
                onEntityDragStart={(entity) =>
                  dispatch({ type: 'START_DRAG_ENTITY', payload: entity })
                }
              />
            );
          })
        )}
        <NpcLayer
          label="NPC current position"
          style={npcStyle}
          onPointerDown={(event) => {
            event.stopPropagation();
            dispatch({ type: 'START_DRAG_ENTITY', payload: 'npc' });
          }}
        />
      </div>

      <PathOverlay
        pathLength={npc.pathState.currentPath.length}
        status={npc.pathState.resultStatus}
        debugEnabled={pathfinding.showDebugOverlay}
        trailEnabled={state.showMovementTrail}
      />
    </section>
  );
}
