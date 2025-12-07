"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { RecoveryStatus } from "@/components/recovery/RecoveryStatus";
import { Button } from "@/components/common/Button";
import { useSimulationStore } from "@/store/simulationStore";

export default function RecoveryLabPage() {
  const seeds = useSimulationStore((s) => Object.values(s.seeds));
  const devices = useSimulationStore((s) => Object.values(s.devices));

  const handleStartRecovery = () => {
    // Placeholder: Start recovery functionality
    console.log("Start recovery clicked");
  };

  // Check if there are seeds available for recovery (seeds that can be restored)
  const hasRecoverableSeeds = seeds.length > 0;

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recovery Lab</h1>
          <p className="text-gray-600">
            Practice recovery workflows using your backups. Learn how to restore
            wallets from seed phrases and backup media.
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recovery Simulation</h2>
              <Button
                onClick={handleStartRecovery}
                disabled={!hasRecoverableSeeds}
              >
                Start Recovery
              </Button>
            </div>
            {!hasRecoverableSeeds && (
              <p className="text-sm text-gray-500 mt-2">
                Create seeds (via scenarios) first before practicing recovery.
              </p>
            )}
          </Card>

          <RecoveryStatus />

          <Card title="Recovery Instructions">
            <div className="space-y-4 text-gray-600">
              <p>
                In a real recovery scenario, you would:
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Locate all your backup media (paper, steel, digital)</li>
                <li>Verify the integrity of your seed phrases</li>
                <li>Restore the seed to a hardware device</li>
                <li>Verify the wallet addresses match your records</li>
                <li>Test with a small transaction if possible</li>
              </ol>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

