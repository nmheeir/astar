import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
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
  const lastFrameTimeRef = useRef<number | null>(null);

  useEffect(() => {
    dispatch({ type: 'RECALCULATE_PATH' });
  }, []);

  useEffect(() => {
    if (!state.isRunning) {
      lastFrameTimeRef.current = null;
      return;
    }

    let frameId: number;

    function animate(timestamp: number) {
      const lastFrameTime = lastFrameTimeRef.current ?? timestamp;
      const deltaMs = Math.min(timestamp - lastFrameTime, 100);
      lastFrameTimeRef.current = timestamp;
      dispatch({ type: 'ADVANCE_SIMULATION_FRAME', payload: { deltaMs } });
      frameId = window.requestAnimationFrame(animate);
    }

    frameId = window.requestAnimationFrame(animate);

    return () => window.cancelAnimationFrame(frameId);
  }, [state.isRunning]);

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
