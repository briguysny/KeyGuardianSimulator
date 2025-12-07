import { ScenarioId } from "./types";

// Forward declare to avoid circular dependency
export type EngineAction = any; // Will be properly typed when imported in engine files

export type ScenarioOutcome = "Unknown" | "Success" | "Partial" | "Failure";

export interface ScenarioStep {
  id: string;
  title: string;
  description: string;
  // If this step is a decision:
  choices?: {
    id: string;
    label: string;
    // Engine action(s) that should run if chosen
    actions: EngineAction[];
    nextStepId: string;
  }[];
  // If this step should auto-apply incidents when reached:
  autoActions?: EngineAction[];
  // Optional completion check
  completionCheck?: ScenarioCompletionCheck;
}

export interface ScenarioCompletionCheck {
  kind:
    | "FUNDS_IN_WALLET"
    | "FUNDS_LOST"
    | "MULTISIG_RECOVERED"
    | "BACKUP_INSUFFICIENT";
  params: any;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  title: string;
  description: string;
  tags: string[];
  initialStateOverride?: Record<string, any>; // Optional state patch (avoiding circular import)
  steps: ScenarioStep[];
  entryStepId: string;
}

export interface ScenarioRuntime {
  scenarioId: ScenarioId;
  currentStepId: string;
  completed: boolean;
  outcome?: ScenarioOutcome;
  startedAt: number;
  completedAt?: number;
}
