"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { WalletPolicySummary } from "@/components/wallets/WalletPolicySummary";
import { Button } from "@/components/common/Button";
import { Stepper } from "@/components/common/Stepper";
import { useSimulationStore } from "@/store/simulationStore";
import { useState } from "react";

export default function WalletLabPage() {
  const wallets = useSimulationStore((s) => Object.values(s.wallets));
  const [walletType, setWalletType] = useState<"SingleSig" | "Multisig" | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleCreateSingleSig = () => {
    setWalletType("SingleSig");
    setCurrentStep(1);
  };

  const handleCreateMultisig = () => {
    setWalletType("Multisig");
    setCurrentStep(1);
  };

  const singleSigSteps = ["Select Device", "Configure Policy", "Verify", "Complete"];
  const multisigSteps = ["Select Devices", "Set Threshold", "Configure Policy", "Verify", "Complete"];

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Wallet Lab</h1>
          <p className="text-gray-600">
            Create and manage single-sig and multisig wallet configurations.
            Practice wallet setup workflows.
          </p>
        </div>

        <div className="space-y-6">
          {!walletType ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Single Signature Wallet">
                <p className="text-gray-600 mb-4">
                  Create a standard single-signature wallet controlled by one device.
                </p>
                <Button onClick={handleCreateSingleSig}>Create Single-Sig</Button>
              </Card>

              <Card title="Multisig Wallet">
                <p className="text-gray-600 mb-4">
                  Create a multisig wallet requiring multiple signatures for transactions.
                </p>
                <Button onClick={handleCreateMultisig}>Create Multisig</Button>
              </Card>
            </div>
          ) : (
            <div>
              <Stepper
                steps={walletType === "SingleSig" ? singleSigSteps : multisigSteps}
                currentStep={currentStep}
              />
              <Card>
                <p className="text-gray-600 mb-4">
                  Wallet setup flow for {walletType} will be implemented here.
                </p>
                <div className="flex gap-2">
                  <Button onClick={() => setWalletType(null)} variant="secondary">
                    Cancel
                  </Button>
                  {currentStep > 0 && (
                    <Button onClick={() => setCurrentStep(currentStep - 1)} variant="secondary">
                      Previous
                    </Button>
                  )}
                  {currentStep < (walletType === "SingleSig" ? singleSigSteps.length - 1 : multisigSteps.length - 1) && (
                    <Button onClick={() => setCurrentStep(currentStep + 1)}>
                      Next
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          )}

          {wallets.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Created Wallets</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wallets.map((wallet) => (
                  <WalletPolicySummary key={wallet.id} policy={wallet.policy} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

