import { SimulationState } from "./state";
import { EngineAction } from "./actions";
import { ScenarioDefinition, ScenarioRuntime, ScenarioCompletionCheck } from "../models/scenario";
import { WalletId } from "../models/types";
import { reduceSimulationState } from "./reducer";

export function executeScenarioStep(
  state: SimulationState,
  scenarioDef: ScenarioDefinition,
  choiceId?: string
): { newState: SimulationState; nextStepId?: string } {
  const runtime = state.scenarios[scenarioDef.id];
  if (!runtime) {
    return { newState: state };
  }

  const currentStep = scenarioDef.steps.find((s) => s.id === runtime.currentStepId);
  if (!currentStep) {
    // Initialize to entry step if not set
    const entryStep = scenarioDef.steps.find((s) => s.id === scenarioDef.entryStepId);
    if (entryStep) {
      let newState = {
        ...state,
        scenarios: {
          ...state.scenarios,
          [scenarioDef.id]: {
            ...runtime,
            currentStepId: entryStep.id,
          },
        },
      };

      // Execute auto-actions if any
      if (entryStep.autoActions) {
        for (const action of entryStep.autoActions) {
          newState = reduceSimulationState(newState, action);
        }
      }

      return { newState, nextStepId: entryStep.id };
    }
    return { newState: state };
  }

  // If a choice was made, execute its actions
  if (choiceId && currentStep.choices) {
    const choice = currentStep.choices.find((c) => c.id === choiceId);
    if (choice) {
      let newState = state;
      for (const action of choice.actions) {
        newState = reduceSimulationState(newState, action);
      }

      // Check completion if needed
      const completionResult = checkScenarioCompletion(
        newState,
        scenarioDef,
        choice.nextStepId
      );

      if (completionResult.completed) {
        newState = {
          ...newState,
          scenarios: {
            ...newState.scenarios,
            [scenarioDef.id]: {
              ...newState.scenarios[scenarioDef.id],
              completed: true,
              outcome: completionResult.outcome,
              completedAt: Date.now(),
            },
          },
        };
        return { newState };
      }

      // Execute auto-actions for the next step if it exists
      const nextStep = scenarioDef.steps.find((s) => s.id === choice.nextStepId);
      if (nextStep && nextStep.autoActions) {
        for (const action of nextStep.autoActions) {
          newState = reduceSimulationState(newState, action);
        }
      }

      return { newState, nextStepId: choice.nextStepId };
    }
  }

  // Execute auto-actions if any (only if we're not processing a choice)
  // When processing a choice, autoActions for the next step are handled above
  let newState = state;
  if (!choiceId && currentStep.autoActions) {
    for (const action of currentStep.autoActions) {
      newState = reduceSimulationState(newState, action);
    }
  }

  return { newState, nextStepId: currentStep.id };
}

function checkScenarioCompletion(
  state: SimulationState,
  scenarioDef: ScenarioDefinition,
  stepId: string
): { completed: boolean; outcome?: "success" | "partial" | "failure" } {
  const step = scenarioDef.steps.find((s) => s.id === stepId);
  if (!step || !step.completionCheck) {
    return { completed: false };
  }

  const check = step.completionCheck;

  switch (check.kind) {
    case "FUNDS_IN_WALLET": {
      const walletId = check.params.walletId as WalletId;
      if (walletId && walletId !== "") {
        const wallet = state.wallets[walletId];
        if (wallet && wallet.balanceSats > 0) {
          return { completed: true, outcome: "success" };
        }
        return { completed: false };
      }
      // If no walletId specified, check if any single-sig wallet has funds (for recovery scenarios)
      const singleSigWallets = Object.values(state.wallets).filter(
        (w) => w.policy.type === "SingleSig" && w.balanceSats > 0
      );
      if (singleSigWallets.length > 0) {
        return { completed: true, outcome: "success" };
      }
      return { completed: false };
    }

    case "FUNDS_LOST": {
      // Check logs for FUNDS_LOST entries
      const hasLostFunds = state.logs.some((log) => log.kind === "FUNDS_LOST");
      if (hasLostFunds) {
        return { completed: true, outcome: "failure" };
      }
      return { completed: false };
    }

    case "MULTISIG_RECOVERED": {
      // Check if a multisig wallet exists and has funds
      const multisigWallets = Object.values(state.wallets).filter(
        (w) => w.policy.type === "MultiSig" && w.balanceSats > 0
      );
      if (multisigWallets.length > 0) {
        return { completed: true, outcome: "success" };
      }
      return { completed: false };
    }

    case "BACKUP_INSUFFICIENT": {
      // Check logs for backup-related errors
      const hasBackupError = state.logs.some(
        (log) =>
          log.kind === "ERROR" &&
          log.message.toLowerCase().includes("insufficient")
      );
      if (hasBackupError) {
        return { completed: true, outcome: "failure" };
      }
      return { completed: false };
    }

    default:
      return { completed: false };
  }
}

export function initializeScenario(
  state: SimulationState,
  scenarioDef: ScenarioDefinition
): SimulationState {
  // Apply initial state override if provided
  let newState = { ...state };
  if (scenarioDef.initialStateOverride) {
    // Merge devices if provided
    if (scenarioDef.initialStateOverride.devices) {
      newState = {
        ...newState,
        devices: {
          ...newState.devices,
          ...scenarioDef.initialStateOverride.devices,
        },
      };
    }
    // Merge other state overrides if needed
    if (scenarioDef.initialStateOverride.seeds) {
      newState = {
        ...newState,
        seeds: {
          ...newState.seeds,
          ...scenarioDef.initialStateOverride.seeds,
        },
      };
    }
  }

  // Create scenario runtime
  const runtime: ScenarioRuntime = {
    scenarioId: scenarioDef.id,
    currentStepId: scenarioDef.entryStepId,
    completed: false,
    startedAt: Date.now(),
  };

  newState = {
    ...newState,
    scenarios: {
      ...newState.scenarios,
      [scenarioDef.id]: runtime,
    },
    currentScenarioId: scenarioDef.id,
  };

  // Execute entry step to run any auto-actions
  const result = executeScenarioStep(newState, scenarioDef);
  return result.newState;
}
