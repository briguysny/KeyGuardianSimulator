"use client";

import { useSimulationStore } from "@/store/simulationStore";
import { getScenario } from "@/content/scenarios";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { PSBTView } from "../psbt/PSBTView";
import { WalletType } from "@/core/models/wallet";
import { SafeCardScreen, SafeCardScreenMode } from "../deviceScreens/SafeCardScreen";
import { DeviceKind } from "@/core/models/device";

export function ScenarioStepView() {
  // All hooks must be called at the top, before any conditional returns
  const currentScenarioId = useSimulationStore((s) => s.currentScenarioId);
  const advanceScenario = useSimulationStore((s) => s.advanceScenario);
  const dispatch = useSimulationStore((s) => s.dispatch);
  const wallets = useSimulationStore((s) => Object.values(s.wallets));
  const psbts = useSimulationStore((s) => Object.values(s.psbts));
  const scenarios = useSimulationStore((s) => s.scenarios);
  const setScenarioStep = useSimulationStore((s) => s.setScenarioStep);
  const devices = useSimulationStore((s) => s.devices);
  const seeds = useSimulationStore((s) => s.seeds);

  // Now we can do conditional logic and early returns
  if (!currentScenarioId) {
    return (
      <Card>
        <p className="text-gray-600 text-center py-8">
          No active scenario. Select a scenario from the sidebar to begin.
        </p>
      </Card>
    );
  }

  const scenarioDef = getScenario(currentScenarioId);
  if (!scenarioDef) {
    return (
      <Card>
        <p className="text-red-600">Scenario not found: {currentScenarioId}</p>
      </Card>
    );
  }

  const runtime = scenarios[currentScenarioId];
  if (!runtime) {
    return (
      <Card>
        <p className="text-gray-600">Loading scenario...</p>
      </Card>
    );
  }

  const currentStep = scenarioDef.steps.find((s) => s.id === runtime.currentStepId);
  if (!currentStep) {
    // Try to find entry step if current step not found
    const entryStep = scenarioDef.steps.find((s) => s.id === scenarioDef.entryStepId);
    if (entryStep) {
      // This shouldn't happen, but handle gracefully
      return (
        <Card>
          <p className="text-gray-600">
            Step not found: {runtime.currentStepId}. Starting from beginning...
          </p>
        </Card>
      );
    }
    return (
      <Card>
        <p className="text-red-600">Step not found: {runtime.currentStepId}</p>
      </Card>
    );
  }

  const handleChoice = (choiceId: string) => {
    advanceScenario(scenarioDef, choiceId);
  };

  // Find the vault wallet (2-of-3 multisig) for PSBT UI
  const vaultWallet = wallets.find(
    (w) =>
      w.policy.type === WalletType.MultiSig &&
      w.policy.name.includes("Vault") &&
      w.policy.m === 2 &&
      w.policy.n === 3
  );

  // Find the most recent PSBT for the vault wallet
  const vaultPsbt =
    vaultWallet &&
    psbts
      .filter((p) => p.fromWalletId === vaultWallet.id && !p.finalized)
      .sort((a, b) => b.collectedSignatures.length - a.collectedSignatures.length)[0];

  // Check if we're on the sign_and_finalize step
  const isSignAndFinalizeStep = currentStep.id === "sign_and_finalize";

  const handleSign = (deviceId: string) => {
    if (vaultPsbt) {
      dispatch({
        type: "DEVICE_SIGN_PSBT",
        deviceId,
        psbtId: vaultPsbt.id,
      });
    }
  };

  // Check if we should auto-advance to success
  const shouldAdvanceToSuccess =
    isSignAndFinalizeStep && vaultPsbt && vaultPsbt.finalized;

  // Check if this is the Single-Sig scenario and should show device screen
  const isSingleSigScenario = currentScenarioId === "single_sig_setup_and_recovery";
  
  // Map Single-Sig scenario steps to SafeCard screen modes based on device state
  const getSafeCardMode = (stepId: string): SafeCardScreenMode | null => {
    if (!isSingleSigScenario) return null;
    
    // Find the primary SafeCard device (prefer non-destroyed, but show destroyed if that's all we have)
    const safecardDevice = Object.values(devices).find(
      (d) => d.kind === DeviceKind.SafeCard
    ) || Object.values(devices).find(
      (d) => d.kind === DeviceKind.SafeCard && d.destroyed
    );
    
    if (!safecardDevice) {
      // No device yet - show welcome
      if (stepId === "start") return "welcome";
      return null;
    }
    
    // Derive mode from device status and seed state
    const seed = safecardDevice.seedId ? seeds[safecardDevice.seedId] : undefined;
    const hasBackup = seed ? seed.backupIds.length > 0 : false;
    
    // Device is lost - show dark/ready state
    if (safecardDevice.destroyed || safecardDevice.status === "lost") {
      return "ready"; // Show ready state even though device is lost
    }
    
    // Map based on step and device state
    if (stepId === "start") return "welcome";
    if (stepId === "setup_device") {
      if (safecardDevice.status === "blank") return "create-seed-confirm";
      if (safecardDevice.status === "initialized") return "show-seed";
      return "create-seed-confirm";
    }
    if (stepId === "backup_seed") {
      if (hasBackup) return "confirm-backup";
      return "show-seed";
    }
    if (stepId === "create_wallet") {
      if (hasBackup) return "confirm-backup";
      return "ready";
    }
    if (stepId === "fund_wallet") return "export-xpub";
    if (stepId === "incident") return "ready";
    if (stepId === "recovery") {
      // Find the recovery device (SafeCard #2)
      const recoveryDevice = Object.values(devices).find(
        (d) => d.kind === DeviceKind.SafeCard && d.label.includes("#2")
      );
      if (recoveryDevice && recoveryDevice.status === "restored") {
        return "ready";
      }
      return "welcome";
    }
    if (stepId === "verify_recovery") return "ready";
    
    return null;
  };

  // Get device and seed data for SafeCard screen
  const getDeviceData = () => {
    if (!isSingleSigScenario) return { seedWords: undefined, fingerprint: undefined };
    
    // Find the primary SafeCard device (prefer active, fall back to destroyed)
    const safecardDevice = Object.values(devices).find(
      (d) => d.kind === DeviceKind.SafeCard && !d.destroyed
    ) || Object.values(devices).find(
      (d) => d.kind === DeviceKind.SafeCard
    );
    
    if (!safecardDevice || !safecardDevice.seedId) {
      return { seedWords: undefined, fingerprint: undefined };
    }
    
    const seed = seeds[safecardDevice.seedId];
    if (!seed) {
      return { seedWords: undefined, fingerprint: undefined };
    }
    
    // Return placeholder words (not real seed words)
    return {
      seedWords: ["word1", "word2", "word3", "word4"],
      fingerprint: seed.fingerprint,
    };
  };

  const safeCardMode = getSafeCardMode(currentStep.id);
  const deviceData = getDeviceData();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Step explanation */}
        <Card title={currentStep.title}>
          <div className="space-y-4">
            <p className="text-gray-700">{currentStep.description}</p>

            {runtime.completed && (
              <div
                className={`p-3 rounded ${
                  runtime.outcome === "success"
                    ? "bg-green-100 text-green-800"
                    : runtime.outcome === "failure"
                    ? "bg-red-100 text-red-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                <strong>Scenario {runtime.completed ? "Completed" : "In Progress"}</strong>
                {runtime.outcome && (
                  <span className="ml-2">({runtime.outcome})</span>
                )}
              </div>
            )}

            {currentStep.choices && currentStep.choices.length > 0 && !isSignAndFinalizeStep && (
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Choose an action:</h4>
                <div className="flex flex-col gap-2">
                  {currentStep.choices.map((choice) => (
                    <Button
                      key={choice.id}
                      onClick={() => handleChoice(choice.id)}
                      variant="primary"
                      className="w-full text-left justify-start"
                    >
                      {choice.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {(!currentStep.choices || currentStep.choices.length === 0) &&
              !runtime.completed &&
              !isSignAndFinalizeStep && (
                <p className="text-sm text-gray-500 italic">
                  Waiting for scenario to advance...
                </p>
              )}
          </div>
        </Card>

        {/* Right: Device Micro-Screen (only for Single-Sig scenario) */}
        {isSingleSigScenario && safeCardMode && (
          <div className="flex items-center justify-center">
            <SafeCardScreen
              mode={safeCardMode}
              seedWords={deviceData.seedWords}
              fingerprint={deviceData.fingerprint}
            />
          </div>
        )}
      </div>

      {/* Show success message and advance button when PSBT is finalized */}
      {shouldAdvanceToSuccess && (
        <Card>
          <div className="space-y-3">
            <p className="text-green-700 font-semibold">
              ✓ Transaction finalized! The vault wallet now has 0.79 BTC (change from the transaction).
            </p>
            <Button
              onClick={() => {
                setScenarioStep(scenarioDef.id, "success");
              }}
              variant="primary"
              className="w-full"
            >
              View Success
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

