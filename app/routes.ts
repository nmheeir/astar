import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('benchmark-analysis', 'routes/benchmark-analysis.tsx'),
] satisfies RouteConfig;
