import type {
  VisualizationAlgorithm,
  VisualizationStep,
} from '~/visualization/visualization-types';

const phaseLabels: Record<VisualizationStep['phase'], string> = {
  select_current: 'Select next node',
  mark_visited: 'Mark as visited',
  expand_neighbors: 'Expand neighbors',
  update_cost: 'Update costs',
  final_path: 'Final path',
};

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '-';
  }
  return value.toFixed(2);
}

export function VisualizationInfoPanel({
  algorithm,
  step,
  stepCount,
  currentStepIndex,
}: {
  algorithm: VisualizationAlgorithm;
  step: VisualizationStep | undefined;
  stepCount: number;
  currentStepIndex: number;
}) {
  const current = step?.currentNode;
  const formula = algorithm === 'astar' ? 'f(n) = g(n) + h(n)' : 'f(n) = g(n)';

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="mb-3 font-semibold text-slate-950">Runtime Information</h3>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <Info
          label="Step"
          value={stepCount === 0 ? '0/0' : `${currentStepIndex + 1}/${stepCount}`}
        />
        <Info label="Phase" value={step ? phaseLabels[step.phase] : '-'} />
        <Info label="Current node" value={current ? `${current.pos[0]}, ${current.pos[1]}` : '-'} />
        <Info label="Open set" value={String(step?.openSet.length ?? 0)} />
        <Info label="Closed set" value={String(step?.closedSet.length ?? 0)} />
        <Info label="Path cost" value={formatNumber(step?.totalPathCost)} />
      </div>

      <div className="mt-4 rounded-md bg-slate-50 p-3">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Formula</div>
        <div className="mt-1 font-mono text-sm text-slate-950">{formula}</div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <Info label="g(n)" value={formatNumber(current?.gCost)} />
        <Info label="h(n)" value={algorithm === 'astar' ? formatNumber(current?.hCost) : '0.00'} />
        <Info label="f(n)" value={formatNumber(current?.fCost)} />
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 p-2">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-semibold text-slate-950">{value}</div>
    </div>
  );
}
