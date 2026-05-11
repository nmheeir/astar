import { BotIcon } from 'lucide-react';

export function NpcLayer({ label }: { label: string }) {
  return (
    <span
      className="absolute inset-1 flex items-center justify-center rounded-md bg-cyan-500 text-white shadow-sm ring-2 ring-white"
      title={label}
    >
      <BotIcon className="size-4 sm:size-5" />
    </span>
  );
}
