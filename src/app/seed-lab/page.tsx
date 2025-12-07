"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { SeedEntrySimulator } from "@/components/seed/SeedEntrySimulator";
import { SeedSummary } from "@/components/seed/SeedSummary";
import { useSimulationStore } from "@/store/simulationStore";

export default function SeedLabPage() {
  const seeds = useSimulationStore((s) => Object.values(s.seeds));

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Seed Lab</h1>
          <p className="text-gray-600">
            Practice creating, entering, and verifying seed phrases in a safe
            environment. Learn BIP39, SLIP39, and seed QR formats.
          </p>
        </div>

        <div className="space-y-6">
          <SeedEntrySimulator />

          {seeds.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Created Seeds</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {seeds.map((seed) => (
                  <SeedSummary key={seed.id} seed={seed} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

