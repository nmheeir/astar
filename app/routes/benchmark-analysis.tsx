import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeftIcon } from 'lucide-react';
import { Link } from 'react-router';
import {
  createBenchmarkAnalysis,
  type BenchmarkAnalysis,
  type BenchmarkRunAnalysis,
} from '~/benchmark/benchmark-analysis';
import { loadLatestBenchmarkResult } from '~/benchmark/benchmark-storage';
import type { BenchmarkBatchResult, BenchmarkMetricStats } from '~/benchmark/benchmark-types';
import type { Route } from './+types/benchmark-analysis';

type SortMode = 'costPenalty' | 'speedup' | 'visitedSaved';
type FilterMode = 'outliers' | 'nonOptimal' | 'all';
type CanvasDraw = (ctx: CanvasRenderingContext2D, size: { width: number; height: number }) => void;

const chartColors = {
  astar: '#0f766e',
  dijkstra: '#334155',
  penalty: '#dc2626',
  grid: '#e2e8f0',
  text: '#475569',
  faint: '#f8fafc',
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Benchmark Analysis - A* vs Dijkstra' },
    {
      name: 'description',
      content: 'Canvas-based analysis dashboard for A* and Dijkstra batch benchmark results.',
    },
  ];
}

export default function BenchmarkAnalysisRoute() {
  const [result, setResult] = useState<BenchmarkBatchResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('costPenalty');
  const [filterMode, setFilterMode] = useState<FilterMode>('outliers');

  useEffect(() => {
    setResult(loadLatestBenchmarkResult());
    setLoaded(true);
  }, []);

  const analysis = useMemo(() => (result ? createBenchmarkAnalysis(result) : null), [result]);
  const tableRuns = useMemo(() => {
    if (!analysis) {
      return [];
    }

    const source =
      filterMode === 'outliers'
        ? analysis.outlierRuns
        : filterMode === 'nonOptimal'
          ? analysis.runs.filter((run) => !run.isOptimal)
          : analysis.runs;

    return [...source].sort((a, b) => compareRuns(a, b, sortMode)).slice(0, 10);
  }, [analysis, filterMode, sortMode]);

  if (!loaded) {
    return <main className="min-h-screen bg-slate-50 p-6 text-slate-950" />;
  }

  if (!analysis || !result) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-950">
        <div className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-6">
          <Link className="mb-4 inline-flex items-center gap-2 text-sm text-slate-600" to="/">
            <ArrowLeftIcon className="size-4" />
            Back to simulation
          </Link>
          <h1 className="text-2xl font-bold">No benchmark result found</h1>
          <p className="mt-2 text-sm text-slate-600">
            Run a batch benchmark first, then open this analysis dashboard from the Benchmark panel.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-5 text-slate-950 lg:px-6 lg:py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <header className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <Link className="mb-2 inline-flex items-center gap-2 text-sm text-slate-600" to="/">
                <ArrowLeftIcon className="size-4" />
                Back to simulation
              </Link>
              <h1 className="text-2xl font-bold sm:text-3xl">Benchmark Analysis</h1>
              <p className="mt-1 text-sm text-slate-600">
                A* vs Dijkstra tradeoff across paired seeded maps.
              </p>
            </div>
            <div className="rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
              {result.config.iterations} runs · {result.config.rows}x{result.config.cols} · seed{' '}
              <strong className="text-slate-950">{result.config.seed}</strong>
            </div>
          </div>

          <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-4">
            <ConfigPill label="Heuristic" value={result.config.heuristicName} />
            <ConfigPill
              label="Weights"
              value={`g=${result.config.weights.gWeight}, h=${result.config.weights.hWeight}`}
            />
            <ConfigPill
              label="Diagonal"
              value={result.config.diagonal.allowed ? result.config.diagonal.cornerCutting : 'none'}
            />
            <ConfigPill label="Runtime" value={`${formatNumber(result.durationMs, 0)} ms`} />
          </div>
        </header>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Kpi label="Avg speedup" value={`${formatNumber(result.comparison.speedup, 2)}x`} />
          <Kpi label="Median speedup" value={`${formatNumber(analysis.medianSpeedup, 2)}x`} />
          <Kpi
            label="Visited saved"
            value={formatPercent(result.comparison.visitedReductionPercent)}
          />
          <Kpi label="Optimality" value={formatPercent(result.comparison.optimalityRate * 100)} />
          <Kpi
            label="Worst penalty"
            value={formatPercent(analysis.worstCostPenaltyPercent)}
            intent={analysis.worstCostPenaltyPercent > 0 ? 'warning' : 'default'}
          />
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <CanvasCard
            title="Speed vs Cost Penalty"
            subtitle="Each dot is one paired run. Red dots are faster but non-optimal."
            draw={(ctx, size) => drawScatter(ctx, size, analysis)}
          />
          <CanvasCard
            title="Speedup Distribution"
            subtitle={`p95 speedup ${formatNumber(analysis.p95Speedup, 2)}x`}
            draw={(ctx, size) =>
              drawHistogram(
                ctx,
                size,
                analysis.runs.map((run) => run.speedup),
                'Speedup',
                'x',
                chartColors.astar
              )
            }
          />
          <CanvasCard
            title="Cost Penalty Distribution"
            subtitle={`${analysis.nonOptimalCount} non-optimal runs out of ${analysis.runs.length}`}
            draw={(ctx, size) =>
              drawHistogram(
                ctx,
                size,
                analysis.runs.map((run) => Math.max(0, run.costDeltaPercent)),
                'Cost penalty',
                '%',
                chartColors.penalty
              )
            }
          />
          <CanvasCard
            title="P50/P95 Comparison"
            subtitle="Bars are normalized within each metric pair."
            draw={(ctx, size) => drawComparisonBars(ctx, size, result)}
          />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Run Inspector</h2>
              <p className="text-xs text-slate-500">
                Top 10 runs by selected filter and sort. Use this to find where A* traded optimality
                for speed.
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <select
                className="h-8 rounded-md border border-slate-300 bg-white px-2"
                value={filterMode}
                onChange={(event) => setFilterMode(event.currentTarget.value as FilterMode)}
              >
                <option value="outliers">Outliers</option>
                <option value="nonOptimal">Non-optimal</option>
                <option value="all">All runs</option>
              </select>
              <select
                className="h-8 rounded-md border border-slate-300 bg-white px-2"
                value={sortMode}
                onChange={(event) => setSortMode(event.currentTarget.value as SortMode)}
              >
                <option value="costPenalty">Cost penalty</option>
                <option value="speedup">Speedup</option>
                <option value="visitedSaved">Visited saved</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-xs">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <Th>Run</Th>
                  <Th>Optimal</Th>
                  <Th>Speedup</Th>
                  <Th>A* cost</Th>
                  <Th>Dijkstra cost</Th>
                  <Th>Cost delta</Th>
                  <Th>Visited saved</Th>
                  <Th>Runtime</Th>
                </tr>
              </thead>
              <tbody>
                {tableRuns.map((run) => (
                  <tr key={`${run.iteration}-${run.mapSeed}`} className="border-t border-slate-100">
                    <Td>#{run.iteration}</Td>
                    <Td>{run.isOptimal ? 'yes' : 'no'}</Td>
                    <Td>{formatNumber(run.speedup, 2)}x</Td>
                    <Td>{formatNumber(run.astarTotalCost, 2)}</Td>
                    <Td>{formatNumber(run.dijkstraTotalCost, 2)}</Td>
                    <Td className={run.costDeltaPercent > 0 ? 'text-red-700' : 'text-slate-700'}>
                      {formatPercent(run.costDeltaPercent)}
                    </Td>
                    <Td>{formatPercent(run.visitedReductionPercent)}</Td>
                    <Td>
                      {formatNumber(run.astarRuntimeMs, 2)} /{' '}
                      {formatNumber(run.dijkstraRuntimeMs, 2)} ms
                    </Td>
                  </tr>
                ))}
                {tableRuns.length === 0 && (
                  <tr>
                    <Td colSpan={8}>No runs match this filter.</Td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function ConfigPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-2">
      <div>{label}</div>
      <strong className="text-slate-950">{value}</strong>
    </div>
  );
}

function Kpi({
  label,
  value,
  intent = 'default',
}: {
  label: string;
  value: string;
  intent?: 'default' | 'warning';
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div
        className={intent === 'warning' ? 'text-xl font-bold text-red-700' : 'text-xl font-bold'}
      >
        {value}
      </div>
    </div>
  );
}

function CanvasCard({
  title,
  subtitle,
  draw,
}: {
  title: string;
  subtitle: string;
  draw: CanvasDraw;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) {
      return;
    }

    const chartCanvas = canvas;
    const chartWrap = wrap;

    function render() {
      const width = Math.max(320, Math.floor(chartWrap.getBoundingClientRect().width));
      const height = 280;
      const ratio = window.devicePixelRatio || 1;
      const ctx = chartCanvas.getContext('2d');

      if (!ctx) {
        return;
      }

      chartCanvas.width = width * ratio;
      chartCanvas.height = height * ratio;
      chartCanvas.style.width = `${width}px`;
      chartCanvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      draw(ctx, { width, height });
    }

    const resizeObserver = new ResizeObserver(render);
    resizeObserver.observe(chartWrap);
    render();

    return () => resizeObserver.disconnect();
  }, [draw]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mb-3 text-xs text-slate-500">{subtitle}</p>
      <div ref={wrapRef} className="w-full overflow-hidden">
        <canvas ref={canvasRef} aria-label={title} />
      </div>
    </div>
  );
}

function drawScatter(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  analysis: BenchmarkAnalysis
) {
  const box = plotBox(size);
  const maxSpeedup = Math.max(1, ...analysis.runs.map((run) => run.speedup));
  const maxPenalty = Math.max(1, ...analysis.runs.map((run) => Math.max(0, run.costDeltaPercent)));

  drawPlotFrame(ctx, box, 'Speedup (x)', 'Cost penalty (%)');

  for (const run of analysis.runs) {
    const x = box.left + (run.speedup / maxSpeedup) * box.width;
    const y = box.bottom - (Math.max(0, run.costDeltaPercent) / maxPenalty) * box.height;
    ctx.fillStyle = run.isOptimal ? 'rgba(15, 118, 110, 0.55)' : 'rgba(220, 38, 38, 0.7)';
    ctx.beginPath();
    ctx.arc(x, y, run.isOptimal ? 2.4 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawAxisValue(ctx, box.left, box.bottom + 16, '0');
  drawAxisValue(ctx, box.right - 18, box.bottom + 16, `${formatNumber(maxSpeedup, 1)}x`);
  drawAxisValue(ctx, box.left - 28, box.top + 4, `${formatNumber(maxPenalty, 1)}%`);
}

function drawHistogram(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  values: number[],
  xLabel: string,
  suffix: string,
  color: string
) {
  const box = plotBox(size);
  const maxValue = Math.max(1, ...values);
  const bucketCount = 12;
  const buckets = Array.from({ length: bucketCount }, () => 0);

  for (const value of values) {
    const index = Math.min(
      bucketCount - 1,
      Math.floor((Math.max(0, value) / maxValue) * bucketCount)
    );
    buckets[index] += 1;
  }

  const maxBucket = Math.max(1, ...buckets);
  const gap = 3;
  const barWidth = box.width / bucketCount - gap;

  drawPlotFrame(ctx, box, xLabel, 'Runs');

  buckets.forEach((count, index) => {
    const height = (count / maxBucket) * box.height;
    const x = box.left + index * (box.width / bucketCount);
    const y = box.bottom - height;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barWidth, height);
  });

  drawAxisValue(ctx, box.left, box.bottom + 16, '0');
  drawAxisValue(ctx, box.right - 36, box.bottom + 16, `${formatNumber(maxValue, 1)}${suffix}`);
}

function drawComparisonBars(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  result: BenchmarkBatchResult
) {
  const compact = size.width < 520;
  const paddingX = compact ? 18 : 28;
  const top = 34;
  const bottom = size.height - 24;
  const labelWidth = compact ? 74 : 108;
  const valueWidth = compact ? 92 : 180;
  const barGap = compact ? 12 : 18;
  const labelX = paddingX;
  const barLeft = labelX + labelWidth + barGap;
  const valueLeft = size.width - paddingX - valueWidth;
  const barRight = Math.max(barLeft, valueLeft - (compact ? 12 : 24));
  const barMaxWidth = Math.max(48, barRight - barLeft);
  const astarValueX = valueLeft;
  const dijkstraValueX = valueLeft + (compact ? 48 : 92);
  const rows = [
    {
      label: 'P50 time',
      astar: result.astar.executionTimeMs.p50,
      dijkstra: result.dijkstra.executionTimeMs.p50,
      format: (value: number) => `${formatNumber(value, 1)}ms`,
    },
    {
      label: 'P95 time',
      astar: result.astar.executionTimeMs.p95,
      dijkstra: result.dijkstra.executionTimeMs.p95,
      format: (value: number) => `${formatNumber(value, 1)}ms`,
    },
    {
      label: 'Visited',
      astar: result.astar.visitedNodes.avg,
      dijkstra: result.dijkstra.visitedNodes.avg,
      format: (value: number) => formatNumber(value, 0),
    },
    {
      label: 'Memory',
      astar: result.astar.estimatedMemoryBytes.avg / 1024,
      dijkstra: result.dijkstra.estimatedMemoryBytes.avg / 1024,
      format: (value: number) => `${formatNumber(value, 0)}KB`,
    },
  ];
  const rowHeight = (bottom - top) / rows.length;

  ctx.fillStyle = chartColors.text;
  ctx.font = '600 12px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('A*', astarValueX, top - 14);
  ctx.fillText('Dijkstra', dijkstraValueX, top - 14);

  rows.forEach((row, index) => {
    const rowCenter = top + index * rowHeight + rowHeight / 2;
    const astarY = rowCenter - 12;
    const dijkstraY = rowCenter + 6;
    const max = Math.max(row.astar, row.dijkstra, 1);
    const astarWidth = (row.astar / max) * barMaxWidth;
    const dijkstraWidth = (row.dijkstra / max) * barMaxWidth;

    ctx.fillStyle = chartColors.text;
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, labelX, rowCenter);
    ctx.fillStyle = chartColors.astar;
    ctx.fillRect(barLeft, astarY, astarWidth, 9);
    ctx.fillStyle = chartColors.dijkstra;
    ctx.fillRect(barLeft, dijkstraY, dijkstraWidth, 9);
    ctx.fillStyle = chartColors.text;
    ctx.fillText(row.format(row.astar), astarValueX, rowCenter);
    ctx.fillText(row.format(row.dijkstra), dijkstraValueX, rowCenter);
  });

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function plotBox(size: { width: number; height: number }) {
  const left = 48;
  const right = size.width - 18;
  const top = 18;
  const bottom = size.height - 38;

  return {
    left,
    right,
    top,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

function drawPlotFrame(
  ctx: CanvasRenderingContext2D,
  box: ReturnType<typeof plotBox>,
  xLabel: string,
  yLabel: string
) {
  ctx.fillStyle = chartColors.faint;
  ctx.fillRect(box.left, box.top, box.width, box.height);
  ctx.strokeStyle = chartColors.grid;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.left, box.top, box.width, box.height);

  for (let i = 1; i < 4; i++) {
    const y = box.top + (box.height / 4) * i;
    ctx.beginPath();
    ctx.moveTo(box.left, y);
    ctx.lineTo(box.right, y);
    ctx.stroke();
  }

  ctx.fillStyle = chartColors.text;
  ctx.font = '12px Inter, sans-serif';
  ctx.fillText(xLabel, box.left, box.bottom + 32);
  ctx.save();
  ctx.translate(14, box.bottom);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();
}

function drawAxisValue(ctx: CanvasRenderingContext2D, x: number, y: number, text: string) {
  ctx.fillStyle = chartColors.text;
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText(text, x, y);
}

function compareRuns(a: BenchmarkRunAnalysis, b: BenchmarkRunAnalysis, sortMode: SortMode) {
  if (sortMode === 'speedup') {
    return b.speedup - a.speedup;
  }
  if (sortMode === 'visitedSaved') {
    return b.visitedReductionPercent - a.visitedReductionPercent;
  }
  return b.costDeltaPercent - a.costDeltaPercent;
}

function formatNumber(value: number, fractionDigits = 2) {
  return Number.isFinite(value) ? value.toFixed(fractionDigits) : '0.00';
}

function formatPercent(value: number, fractionDigits = 1) {
  return `${formatNumber(value, fractionDigits)}%`;
}

function Th({ children }: { children: ReactNode }) {
  return <th className="px-3 py-2 font-medium">{children}</th>;
}

function Td({
  children,
  className = '',
  colSpan,
}: {
  children: ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td className={`px-3 py-2 text-slate-700 ${className}`} colSpan={colSpan}>
      {children}
    </td>
  );
}
