import { BenchmarkPanel } from '~/components/control-panel/benchmark-panel';
import { MapPresetSelector } from '~/components/control-panel/map-preset-selector';
import { NpcConfigPanel } from '~/components/control-panel/npc-config-panel';
import { PathfindingConfigPanel } from '~/components/control-panel/pathfinding-config-panel';
import { SimulationControls } from '~/components/control-panel/simulation-controls';

export function NpcNavigationPanel() {
  return (
    <aside className="flex min-w-0 flex-col gap-3">
      <SimulationControls />
      <MapPresetSelector />
      <NpcConfigPanel />
      <PathfindingConfigPanel />
      <BenchmarkPanel />
    </aside>
  );
}
