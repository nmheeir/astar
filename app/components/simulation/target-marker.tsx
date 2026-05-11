import { CrosshairIcon } from 'lucide-react';

export function TargetMarker({ label }: { label: string }) {
  return (
    <span
      className="absolute inset-1 flex items-center justify-center rounded-md bg-rose-500 text-white shadow-sm ring-2 ring-white"
      title={label}
    >
      <CrosshairIcon className="size-4 sm:size-5" />
    </span>
  );
}
