"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ScenarioSidebar } from "@/components/scenarios/ScenarioSidebar";
import { ScenarioStepView } from "@/components/scenarios/ScenarioStepView";
import { WalletList } from "@/components/wallets/WalletList";
import { DeviceList } from "@/components/devices/DeviceList";
import { EventLog } from "@/components/common/EventLog";
import { CurrentPsbtCard } from "@/components/psbt/CurrentPsbtCard";

export default function ScenariosPage() {
  return (
    <AppShell>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Scenario Runner</h1>
          <p className="text-gray-600">
            Run guided scenarios to practice Bitcoin self-custody workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Scenario Selection and Step View */}
          <div className="lg:col-span-2 space-y-6">
            <ScenarioSidebar />
            <ScenarioStepView />
          </div>

          {/* Right Column: State Views */}
          <div className="space-y-6">
            <CurrentPsbtCard />
            <WalletList />
            <DeviceList />
            <EventLog />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
