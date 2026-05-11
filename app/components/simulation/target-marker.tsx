import { CrosshairIcon } from 'lucide-react';
import type { PointerEventHandler } from 'react';

export function TargetMarker({
  label,
  onPointerDown,
}: {
  label: string;
  onPointerDown?: PointerEventHandler<HTMLSpanElement>;
}) {
  return (
    <span
      className="absolute inset-1 flex cursor-grab items-center justify-center rounded-md bg-rose-500 text-white shadow-sm ring-2 ring-white active:cursor-grabbing"
      title={label}
      onPointerDown={onPointerDown}
    >
      <CrosshairIcon className="size-4 sm:size-5" />
    </span>
  );
}
