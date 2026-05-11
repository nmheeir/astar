import type { PathResultStatus } from '~/simulation/npc-types';

const statusText: Record<PathResultStatus, string> = {
  none: 'No path calculated',
  found: 'Path to target found',
  fallback: 'Target blocked, closest reachable path shown',
  not_found: 'No usable path',
};

export function PathOverlay({
  pathLength,
  status,
  debugEnabled,
  trailEnabled,
}: {
  pathLength: number;
  status: PathResultStatus;
  debugEnabled: boolean;
  trailEnabled: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
      <span>{statusText[status]}</span>
      <span>
        Path cells: <strong className="text-slate-900">{pathLength}</strong>
      </span>
      <span>
        A* debug: <strong className="text-slate-900">{debugEnabled ? 'on' : 'off'}</strong>
      </span>
      <span>
        Trail: <strong className="text-slate-900">{trailEnabled ? 'on' : 'off'}</strong>
      </span>
    </div>
  );
}
