import { BotIcon } from 'lucide-react';
import type { CSSProperties, PointerEventHandler } from 'react';

export function NpcLayer({
  label,
  style,
  onPointerDown,
}: {
  label: string;
  style?: CSSProperties;
  onPointerDown?: PointerEventHandler<HTMLSpanElement>;
}) {
  return (
    <span
      className="absolute z-30 flex cursor-grab items-center justify-center rounded-md bg-cyan-500 text-white shadow-sm ring-2 ring-white active:cursor-grabbing"
      title={label}
      style={style}
      onPointerDown={onPointerDown}
    >
      <BotIcon className="size-4 sm:size-5" />
    </span>
  );
}
