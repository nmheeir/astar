import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { initialSimulationState, simulationReducer } from '~/simulation/simulation-reducer';
import type { SimulationAction, SimulationState } from '~/simulation/simulation-types';
import { isNullOrUndefined } from '~/utils/helpers';

type SimulationContextType = {
  state: SimulationState;
  dispatch: Dispatch<SimulationAction>;
};

const SimulationContext = createContext<SimulationContextType | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(simulationReducer, initialSimulationState);

  useEffect(() => {
    dispatch({ type: 'RECALCULATE_PATH' });
  }, []);

  useEffect(() => {
    if (!state.isRunning) {
      return;
    }

    const delay = Math.max(100, 500 / state.npc.movementSpeed);
    const id = window.setInterval(() => dispatch({ type: 'TICK_SIMULATION' }), delay);
    return () => window.clearInterval(id);
  }, [state.isRunning, state.npc.movementSpeed]);

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulationContext() {
  const ctx = useContext(SimulationContext);
  if (isNullOrUndefined(ctx)) {
    throw new Error('useSimulationContext must be used within a SimulationProvider');
  }
  return ctx;
}
