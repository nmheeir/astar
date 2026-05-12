import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3Icon, DownloadIcon, TimerIcon } from 'lucide-react';
import { Link } from 'react-router';
import { createBenchmarkCsv, createBenchmarkJson } from '~/benchmark/benchmark-export';
import { saveLatestBenchmarkResult } from '~/benchmark/benchmark-storage';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { summarizeBenchmarkHistory } from '~/benchmark/benchmark-summary';
import { useSimulationContext } from '~/simulation/simulation-context';
import type {
  AlgorithmBatchSummary,
  AlgorithmBenchmarkResult,
  BenchmarkBatchConfig,
  BenchmarkBatchProgress,
  BenchmarkBatchResult,
  BenchmarkMetricStats,
  BenchmarkWorkerResponse,
} from '~/benchmark/benchmark-types';

function formatNumber(value: number, fractionDigits = 2) {
  return Number.isFinite(value) ? value.toFixed(fractionDigits) : '0.00';
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${formatNumber(bytes / 1024, 1)} KB`;
}

function formatPercent(value: number, fractionDigits = 1) {
  return `${formatNumber(value, fractionDigits)}%`;
}

function parseGridSize(value: string) {
  const [rows, cols] = value.split('x').map((item) => Number(item));
  return {
    rows: Number.isFinite(rows) ? rows : 12,
    cols: Number.isFinite(cols) ? cols : 12,
  };
}

export function BenchmarkPanel() {
  const { state, dispatch } = useSimulationContext();
  const latest = state.benchmark.latest;
  const summary = summarizeBenchmarkHistory(state.benchmark.history);
  const comparison = state.benchmark.comparison;
  const workerRef = useRef<Worker | null>(null);
  const [iterations, setIterations] = useState(1000);
  const [gridSize, setGridSize] = useState(() => `${state.world.rows}x${state.world.cols}`);
  const [seed, setSeed] = useState('astar-benchmark');
  const [batchProgress, setBatchProgress] = useState<BenchmarkBatchProgress | null>(null);
  const [batchResult, setBatchResult] = useState<BenchmarkBatchResult | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const gridOptions = useMemo(() => {
    return Array.from(
      new Set([`${state.world.rows}x${state.world.cols}`, '12x12', '20x20', '40x40'])
    );
  }, [state.world.cols, state.world.rows]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  function runBatchBenchmark() {
    workerRef.current?.terminate();

    const { rows, cols } = parseGridSize(gridSize);
    const config: BenchmarkBatchConfig = {
      iterations,
      rows,
      cols,
      seed,
      heuristicName: state.pathfinding.heuristicName,
      diagonal: state.pathfinding.diagonal,
      weights: state.pathfinding.weights,
    };
    const worker = new Worker(new URL('../../benchmark/benchmark-worker.ts', import.meta.url), {
      type: 'module',
    });

    workerRef.current = worker;
    setIsBatchRunning(true);
    setIsCancelling(false);
    setBatchError(null);
    setBatchResult(null);
    setBatchProgress({ completed: 0, total: iterations, percent: 0, phase: 'running' });

    worker.onmessage = (event: MessageEvent<BenchmarkWorkerResponse>) => {
      const message = event.data;

      if (message.type === 'progress') {
        setBatchProgress(message.progress);
        return;
      }

      if (message.type === 'complete') {
        setBatchResult(message.result);
        saveLatestBenchmarkResult(message.result);
        setBatchProgress({
          completed: message.result.config.iterations,
          total: message.result.config.iterations,
          percent: 100,
          phase: 'running',
        });
        finishWorker();
        return;
      }

      if (message.type === 'cancelled') {
        setBatchProgress(null);
        finishWorker();
        return;
      }

      setBatchError(message.message);
      finishWorker();
    };

    worker.onerror = (event) => {
      setBatchError(event.message || 'Benchmark worker failed');
      finishWorker();
    };

    worker.postMessage({ type: 'start', config });
  }

  function cancelBatchBenchmark() {
    setIsCancelling(true);
    workerRef.current?.postMessage({ type: 'cancel' });
  }

  function finishWorker() {
    workerRef.current?.terminate();
    workerRef.current = null;
    setIsBatchRunning(false);
    setIsCancelling(false);
  }

  function downloadBatchResult(kind: 'csv' | 'json') {
    if (!batchResult) {
      return;
    }

    const content =
      kind === 'csv' ? createBenchmarkCsv(batchResult) : createBenchmarkJson(batchResult);
    const mime = kind === 'csv' ? 'text/csv' : 'application/json';
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `astar-benchmark-${batchResult.config.seed}.${kind}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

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

      <div className="mt-4 border-t border-slate-200 pt-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-950">Batch Benchmark</h3>
            <p className="text-xs text-slate-500">Runs in a worker without changing the board.</p>
          </div>
          {isBatchRunning ? (
            <Button type="button" size="sm" variant="outline" onClick={cancelBatchBenchmark}>
              {isCancelling ? 'Cancelling' : 'Cancel'}
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={runBatchBenchmark}>
              Run Batch
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="block text-slate-700">
            <span className="mb-1 block font-medium">Iterations</span>
            <Input
              type="number"
              min={1}
              max={10000}
              step={100}
              value={iterations}
              disabled={isBatchRunning}
              onChange={(event) => setIterations(Number(event.currentTarget.value))}
            />
          </label>
          <label className="block text-slate-700">
            <span className="mb-1 block font-medium">Grid size</span>
            <select
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
              value={gridSize}
              disabled={isBatchRunning}
              onChange={(event) => setGridSize(event.currentTarget.value)}
            >
              {gridOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="col-span-2 block text-slate-700">
            <span className="mb-1 block font-medium">Seed</span>
            <Input
              type="text"
              value={seed}
              disabled={isBatchRunning}
              onChange={(event) => setSeed(event.currentTarget.value)}
            />
          </label>
        </div>

        {state.pathfinding.weights.hWeight > 1 && (
          <p className="mt-3 rounded-md bg-amber-50 p-2 text-xs text-amber-800">
            Weighted A* can be faster, but it may sacrifice optimality. Check optimality rate.
          </p>
        )}

        {batchProgress && (
          <div className="mt-3 text-xs text-slate-600">
            <div className="mb-1 flex justify-between gap-3">
              <span>
                {batchProgress.completed}/{batchProgress.total} runs
              </span>
              <span>{formatPercent(batchProgress.percent)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-950 transition-[width]"
                style={{ width: `${Math.min(100, Math.max(0, batchProgress.percent))}%` }}
              />
            </div>
          </div>
        )}

        {batchError && (
          <p className="mt-3 rounded-md bg-red-50 p-2 text-xs text-red-700">{batchError}</p>
        )}

        {batchResult && (
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                {batchResult.config.iterations} runs · {batchResult.config.rows}x
                {batchResult.config.cols} · {formatNumber(batchResult.durationMs, 1)} ms
              </div>
              <div className="flex gap-1">
                <Button type="button" size="sm" variant="outline" asChild>
                  <Link to="/benchmark-analysis">
                    <BarChart3Icon className="size-3.5" />
                    Analysis
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => downloadBatchResult('csv')}
                >
                  <DownloadIcon className="size-3.5" />
                  CSV
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => downloadBatchResult('json')}
                >
                  <DownloadIcon className="size-3.5" />
                  JSON
                </Button>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2 text-xs">
              <Metric
                label="Speedup"
                value={`${formatNumber(batchResult.comparison.speedup, 2)}x`}
              />
              <Metric
                label="Visited saved"
                value={formatPercent(batchResult.comparison.visitedReductionPercent)}
              />
              <Metric
                label="Memory saved"
                value={formatPercent(batchResult.comparison.memoryReductionPercent)}
              />
              <Metric
                label="Optimality"
                value={formatPercent(batchResult.comparison.optimalityRate * 100)}
              />
            </div>

            <BatchSummaryTable astar={batchResult.astar} dijkstra={batchResult.dijkstra} />
          </div>
        )}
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

function HeaderCell({ label }: { label: string }) {
  return <div className="border-b border-slate-200 px-2 py-1.5 font-medium">{label}</div>;
}

function BatchSummaryTable({
  astar,
  dijkstra,
}: {
  astar: AlgorithmBatchSummary;
  dijkstra: AlgorithmBatchSummary;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-slate-200 text-xs">
      <div className="grid grid-cols-[1fr_1fr_1fr] bg-slate-50">
        <HeaderCell label="Metric" />
        <HeaderCell label="A*" />
        <HeaderCell label="Dijkstra" />
        <BatchRow
          label="Avg time"
          astar={astar.executionTimeMs}
          dijkstra={dijkstra.executionTimeMs}
          format={(value) => `${formatNumber(value)} ms`}
        />
        <BatchRow
          label="P95 time"
          astar={astar.executionTimeMs}
          dijkstra={dijkstra.executionTimeMs}
          format={(value) => `${formatNumber(value)} ms`}
          stat="p95"
        />
        <BatchRow
          label="Visited avg"
          astar={astar.visitedNodes}
          dijkstra={dijkstra.visitedNodes}
          format={(value) => formatNumber(value, 1)}
        />
        <BatchRow
          label="Open set avg"
          astar={astar.maxOpenSetSize}
          dijkstra={dijkstra.maxOpenSetSize}
          format={(value) => formatNumber(value, 1)}
        />
        <BatchRow
          label="Path avg"
          astar={astar.pathLength}
          dijkstra={dijkstra.pathLength}
          format={(value) => formatNumber(value, 1)}
        />
        <BatchRow
          label="Memory avg"
          astar={astar.estimatedMemoryBytes}
          dijkstra={dijkstra.estimatedMemoryBytes}
          format={formatBytes}
        />
        <div className="border-t border-slate-100 px-2 py-1.5 text-slate-500">Success</div>
        <div className="border-t border-slate-100 px-2 py-1.5 font-medium">
          {formatPercent(astar.successRate * 100)}
        </div>
        <div className="border-t border-slate-100 px-2 py-1.5 font-medium">
          {formatPercent(dijkstra.successRate * 100)}
        </div>
      </div>
    </div>
  );
}

function BatchRow({
  label,
  astar,
  dijkstra,
  format,
  stat = 'avg',
}: {
  label: string;
  astar: BenchmarkMetricStats;
  dijkstra: BenchmarkMetricStats;
  format: (value: number) => string;
  stat?: keyof BenchmarkMetricStats;
}) {
  return (
    <>
      <div className="border-t border-slate-100 px-2 py-1.5 text-slate-500">{label}</div>
      <div className="border-t border-slate-100 px-2 py-1.5 font-medium">{format(astar[stat])}</div>
      <div className="border-t border-slate-100 px-2 py-1.5 font-medium">
        {format(dijkstra[stat])}
      </div>
    </>
  );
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
