# A\* and Friends: NPC Navigation Simulation

A React + TypeScript web app for the university report topic:

**Ứng dụng thuật toán A\* trong điều hướng NPC trong game 2D**

The project was refactored from an algorithm visualizer into a small, focused 2D NPC navigation simulation. It keeps the original A\* implementation, but presents it through game AI concepts: NPC, target, terrain, obstacles, path recalculation, movement state, and benchmark metrics.

## What This Project Demonstrates

- A tile-based 2D game map represented as a weighted grid.
- One NPC that uses A\* to navigate toward a target.
- Terrain semantics: plain, forest, water, mountain, and wall.
- Dynamic target movement and obstacle painting.
- Automatic path recalculation when the map or target changes.
- Optional A\* debug overlay for visited nodes, frontier, and final path.
- Benchmark metrics for execution time, visited nodes, path length, path cost, max open set size, and recalculation count.

## Tech Stack

- React 19
- TypeScript
- React Router 7
- TailwindCSS
- shadcn/Radix UI primitives
- Vitest

## Architecture

The app is intentionally small and report-friendly. It does not use a large game engine.

```txt
app/
  pathfinding/   A* wrapper, pathfinding request/result types, metrics adapter
  simulation/    NPC state, movement system, path recalculation, reducer, presets
  world/         Terrain model, grid-world helpers, cost-grid conversion
  benchmark/     Benchmark metric types and summaries
  components/    Simulation board and control panels
```

### Core Layers

- **Pathfinding engine**: wraps the existing `aStar()` service with `findNpcPath()`.
- **Simulation system**: manages NPC movement, target movement, terrain painting, and path recalculation.
- **Visualization layer**: renders the 2D grid, NPC, target, path, terrain, and debug overlay.
- **Benchmark system**: records measurable A\* behavior for analysis in the report.

## Running Locally

```bash
pnpm install
pnpm run dev
```

## Testing

```bash
pnpm test
pnpm run typecheck
```

The test suite covers the original A\* behavior plus the new NPC path wrapper, movement system, terrain grid logic, map presets, and benchmark metrics.
