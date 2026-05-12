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
- Drag-and-drop NPC spawn and target placement.
- Interpolated NPC locomotion over tile-based A\* waypoints.
- Optional A\* debug overlay for visited nodes, frontier, final path, and NPC movement trail.
- G/H weight tuning and configurable diagonal movement cost.
- Dedicated Algorithm Visualization section for step-by-step A\* and Dijkstra search.
- Benchmark metrics for execution time, visited nodes, path length, path cost, max open set size, closed set size, estimated memory usage, and recalculation count.
- A\* vs Dijkstra comparison mode on the same map.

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
  visualization/ Step-by-step A* and Dijkstra visualization engine
  world/         Terrain model, grid-world helpers, cost-grid conversion
  benchmark/     Benchmark metric types and summaries
  components/    Simulation board and control panels
```

### Core Layers

- **Pathfinding engine**: wraps the existing `aStar()` service with `findNpcPath()`.
- **Simulation system**: manages interpolated NPC movement, target movement, terrain painting, and path recalculation.
- **Visualization layer**: renders the 2D grid, NPC, target, path, terrain, and debug overlay.
- **Benchmark system**: records measurable A\* behavior and compares A\* against Dijkstra for analysis in the report.

## Notes For The Report

- Path planning remains tile-based, while NPC locomotion is rendered with `requestAnimationFrame` interpolation between waypoints.
- Estimated memory is a deterministic proxy based on visited nodes, max open set size, and path length; it is not a browser heap measurement.
- Dijkstra is implemented through the same pathfinding engine by setting heuristic weight to `0`, which keeps the comparison controlled on the same map and movement rules.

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
