import { ScenarioDefinition } from "@/core/models/scenario";
import { singleSigSetupAndRecovery } from "./singleSigSetupAndRecovery";
import { multisigVault2of3 } from "./multisigVault2of3";

export const scenarios: ScenarioDefinition[] = [
  singleSigSetupAndRecovery,
  multisigVault2of3,
  // More scenarios will be added here
];

export function getScenario(id: string): ScenarioDefinition | undefined {
  return scenarios.find((s) => s.id === id);
}

