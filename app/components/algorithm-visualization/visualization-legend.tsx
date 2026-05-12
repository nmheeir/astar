const items = [
  { label: 'Start', className: 'bg-blue-500' },
  { label: 'Goal', className: 'bg-rose-500' },
  { label: 'Wall', className: 'bg-slate-800' },
  { label: 'Open set', className: 'bg-amber-100 border border-amber-400' },
  { label: 'Visited', className: 'bg-cyan-100 border border-cyan-400' },
  { label: 'Current', className: 'bg-white ring-2 ring-purple-600' },
  { label: 'Neighbor', className: 'bg-orange-100 border border-orange-500' },
  { label: 'Updated', className: 'bg-emerald-100 border border-emerald-500' },
  { label: 'Path', className: 'bg-yellow-200 border border-yellow-500' },
];

export function VisualizationLegend() {
  return (
    <div className="flex flex-wrap gap-2 text-xs text-slate-600">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span className={`size-3 rounded-sm ${item.className}`} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
