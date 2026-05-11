import { TimerIcon } from 'lucide-react';
import { summarizeBenchmarkHistory } from '~/benchmark/benchmark-summary';
import { useSimulationContext } from '~/simulation/simulation-context';

function formatNumber(value: number, fractionDigits = 2) {
  return Number.isFinite(value) ? value.toFixed(fractionDigits) : '0.00';
}

export function BenchmarkPanel() {
  const { state } = useSimulationContext();
  const latest = state.benchmark.latest;
  const summary = summarizeBenchmarkHistory(state.benchmark.history);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-950">
        <TimerIcon className="size-4" />
        Benchmark
      </h2>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <Metric label="Time" value={`${formatNumber(latest?.executionTimeMs ?? 0)} ms`} />
        <Metric label="Visited" value={String(latest?.visitedNodes ?? 0)} />
        <Metric label="Path length" value={String(latest?.pathLength ?? 0)} />
        <Metric label="Total cost" value={formatNumber(latest?.totalCost ?? 0)} />
        <Metric label="Max open set" value={String(latest?.maxOpenSetSize ?? 0)} />
        <Metric label="Repaths" value={String(latest?.recalculationCount ?? 0)} />
      </div>

      <div className="mt-3 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
        {summary.runs} runs · avg {formatNumber(summary.averageExecutionTimeMs)} ms · avg visited{' '}
        {formatNumber(summary.averageVisitedNodes, 1)}
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 p-2">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-semibold text-slate-950">{value}</div>
    </div>
  );
}
