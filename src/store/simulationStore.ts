import { create } from "zustand";
import { SimulationState, createInitialState } from "@/core/engine/state";
import { EngineAction } from "@/core/engine/actions";
import { reduceSimulationState } from "@/core/engine/reducer";
import { ScenarioDefinition } from "@/core/models/scenario";
import { initializeScenario, executeScenarioStep } from "@/core/engine/scenarioEngine";

interface SimulationStore extends SimulationState {
  // Engine dispatch
  dispatch: (action: EngineAction) => void;

  // Scenario helpers
  startScenario: (scenarioDef: ScenarioDefinition) => void;
  advanceScenario: (scenarioDef: ScenarioDefinition, choiceId?: string) => void;
  setScenarioStep: (scenarioId: string, stepId: string) => void;

  // Convenience getters
  getWallet: (walletId: string) => SimulationState["wallets"][string] | undefined;
  getDevice: (deviceId: string) => SimulationState["devices"][string] | undefined;
  getSeed: (seedId: string) => SimulationState["seeds"][string] | undefined;
  getPsbt: (psbtId: string) => SimulationState["psbts"][string] | undefined;

  // Reset
  reset: () => void;
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  ...createInitialState(),

  dispatch: (action) => {
    set((state) => reduceSimulationState(state, action));
  },

  startScenario: (scenarioDef) => {
    set((state) => initializeScenario(state, scenarioDef));
  },

  advanceScenario: (scenarioDef, choiceId) => {
    set((state) => {
      const result = executeScenarioStep(state, scenarioDef, choiceId);
      
      // If nextStepId is returned, update the runtime's currentStepId
      // Note: autoActions for the next step are already executed in executeScenarioStep
      if (result.nextStepId) {
        const runtime = result.newState.scenarios[scenarioDef.id];
        if (runtime) {
          return {
            ...result.newState,
            scenarios: {
              ...result.newState.scenarios,
              [scenarioDef.id]: {
                ...runtime,
                currentStepId: result.nextStepId,
              },
            },
          };
        }
      }
      
      return result.newState;
    });
  },

  setScenarioStep: (scenarioId, stepId) => {
    set((state) => {
      const runtime = state.scenarios[scenarioId];
      if (runtime) {
        return {
          ...state,
          scenarios: {
            ...state.scenarios,
            [scenarioId]: {
              ...runtime,
              currentStepId: stepId,
            },
          },
        };
      }
      return state;
    });
  },

  getWallet: (walletId) => {
    return get().wallets[walletId];
  },

  getDevice: (deviceId) => {
    return get().devices[deviceId];
  },

  getSeed: (seedId) => {
    return get().seeds[seedId];
  },

  getPsbt: (psbtId) => {
    return get().psbts[psbtId];
  },

  reset: () => {
    set(createInitialState());
  },
}));
