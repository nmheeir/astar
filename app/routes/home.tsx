import { AlgorithmVisualizationSection } from '~/components/algorithm-visualization/algorithm-visualization-section';
import type { Route } from './+types/home';
import { NpcNavigationPanel } from '~/components/control-panel/npc-navigation-panel';
import { SimulationBoard } from '~/components/simulation/simulation-board';
import { SimulationProvider } from '~/simulation/simulation-context';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'NPC Navigation Simulation – A* in 2D Games' },
    {
      name: 'description',
      content:
        'A React and TypeScript simulation showing how A* pathfinding can guide NPC navigation in a tile-based 2D game map.',
    },
    { name: 'theme-color', content: '#f8fafc' },
    { property: 'og:title', content: 'NPC Navigation Simulation – A* in 2D Games' },
    {
      property: 'og:description',
      content:
        'Tile-based NPC navigation with A* path recalculation, weighted terrain, dynamic obstacles, and benchmark metrics.',
    },
    { property: 'og:type', content: 'website' },
  ];
}

function Main() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:px-6 lg:py-8">
        <SimulationBoard />
        <NpcNavigationPanel />
      </div>
      {/* <AlgorithmVisualizationSection /> */}
    </main>
  );
}

export default function Home() {
  return (
    <SimulationProvider>
      <Main />
    </SimulationProvider>
  );
}
