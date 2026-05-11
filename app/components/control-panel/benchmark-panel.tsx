import { TimerIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { summarizeBenchmarkHistory } from '~/benchmark/benchmark-summary';
import { useSimulationContext } from '~/simulation/simulation-context';
import type { AlgorithmBenchmarkResult } from '~/benchmark/benchmark-types';

function formatNumber(value: number, fractionDigits = 2) {
  return Number.isFinite(value) ? value.toFixed(fractionDigits) : '0.00';
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${formatNumber(bytes / 1024, 1)} KB`;
}

export function BenchmarkPanel() {
  const { state, dispatch } = useSimulationContext();
  const latest = state.benchmark.latest;
  const summary = summarizeBenchmarkHistory(state.benchmark.history);
  const comparison = state.benchmark.comparison;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
          <TimerIcon className="size-4" />
          Benchmark & Analysis
        </h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => dispatch({ type: 'RUN_BENCHMARK_COMPARISON' })}
        >
          Compare
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <Metric label="Time" value={`${formatNumber(latest?.executionTimeMs ?? 0)} ms`} />
        <Metric label="Visited" value={String(latest?.visitedNodes ?? 0)} />
        <Metric label="Path length" value={String(latest?.pathLength ?? 0)} />
        <Metric label="Total cost" value={formatNumber(latest?.totalCost ?? 0)} />
        <Metric label="Max open set" value={String(latest?.maxOpenSetSize ?? 0)} />
        <Metric label="Repaths" value={String(latest?.recalculationCount ?? 0)} />
        <Metric label="Closed set" value={String(latest?.closedSetSize ?? 0)} />
        <Metric label="Estimated memory" value={formatBytes(latest?.estimatedMemoryBytes ?? 0)} />
      </div>

      <div className="mt-3 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
        {summary.runs} runs · avg {formatNumber(summary.averageExecutionTimeMs)} ms · avg visited{' '}
        {formatNumber(summary.averageVisitedNodes, 1)}
      </div>

      {comparison && (
        <div className="mt-4 overflow-hidden rounded-md border border-slate-200 text-xs">
          <div className="bg-slate-50 px-3 py-2 font-medium text-slate-700">
            A* vs Dijkstra · winner {comparison.winner ?? 'n/a'}
          </div>
          <div className="grid grid-cols-[1fr_1fr_1fr] border-t border-slate-200 bg-white">
            <HeaderCell label="Metric" />
            <HeaderCell label="A*" />
            <HeaderCell label="Dijkstra" />
            <ComparisonRow
              label="Time"
              astar={comparison.astar}
              dijkstra={comparison.dijkstra}
              getValue={(item) => `${formatNumber(item.metrics.executionTimeMs)} ms`}
            />
            <ComparisonRow
              label="Visited"
              astar={comparison.astar}
              dijkstra={comparison.dijkstra}
              getValue={(item) => String(item.metrics.visitedNodes)}
            />
            <ComparisonRow
              label="Path"
              astar={comparison.astar}
              dijkstra={comparison.dijkstra}
              getValue={(item) => String(item.metrics.pathLength)}
            />
            <ComparisonRow
              label="Open set"
              astar={comparison.astar}
              dijkstra={comparison.dijkstra}
              getValue={(item) => String(item.metrics.maxOpenSetSize)}
            />
            <ComparisonRow
              label="Memory"
              astar={comparison.astar}
              dijkstra={comparison.dijkstra}
              getValue={(item) => formatBytes(item.metrics.estimatedMemoryBytes)}
            />
          </div>
        </div>
      )}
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

function HeaderCell({ label }: { label: string }) {
  return <div className="border-b border-slate-200 px-2 py-1.5 font-medium">{label}</div>;
}

function ComparisonRow({
  label,
  astar,
  dijkstra,
  getValue,
}: {
  label: string;
  astar: AlgorithmBenchmarkResult | null;
  dijkstra: AlgorithmBenchmarkResult | null;
  getValue: (result: AlgorithmBenchmarkResult) => string;
}) {
  return (
    <>
      <div className="border-t border-slate-100 px-2 py-1.5 text-slate-500">{label}</div>
      <div className="border-t border-slate-100 px-2 py-1.5 font-medium">
        {astar ? getValue(astar) : '-'}
      </div>
      <div className="border-t border-slate-100 px-2 py-1.5 font-medium">
        {dijkstra ? getValue(dijkstra) : '-'}
      </div>
    </>
  );
}
