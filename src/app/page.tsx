"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import Link from "next/link";
import { useSimulationStore } from "@/store/simulationStore";

export default function HomePage() {
  const seeds = useSimulationStore((s) => Object.keys(s.seeds).length);
  const devices = useSimulationStore((s) => Object.keys(s.devices).length);
  const wallets = useSimulationStore((s) => Object.keys(s.wallets).length);
  const logs = useSimulationStore((s) => s.logs.length);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Key Guardian</h1>
          <p className="text-gray-600 text-lg">
            Interactive Bitcoin Cold Storage Training Simulator
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{seeds}</div>
              <div className="text-sm text-gray-600 mt-1">Seeds</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{devices}</div>
              <div className="text-sm text-gray-600 mt-1">Devices</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{wallets}</div>
              <div className="text-sm text-gray-600 mt-1">Wallets</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{logs}</div>
              <div className="text-sm text-gray-600 mt-1">Events</div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Seed Lab">
            <p className="text-gray-600 mb-4">
              Practice creating, entering, and verifying seed phrases safely.
            </p>
            <Link href="/seed-lab">
              <Button>Open Seed Lab</Button>
            </Link>
          </Card>

          <Card title="Device Lab">
            <p className="text-gray-600 mb-4">
              Simulate hardware wallet setup, initialization, and operations.
            </p>
            <Link href="/device-lab">
              <Button>Open Device Lab</Button>
            </Link>
          </Card>

          <Card title="Wallet Lab">
            <p className="text-gray-600 mb-4">
              Create and manage single-sig and multisig wallet configurations.
            </p>
            <Link href="/wallet-lab">
              <Button>Open Wallet Lab</Button>
            </Link>
          </Card>

          <Card title="Backup Lab">
            <p className="text-gray-600 mb-4">
              Design and manage backup strategies for your seeds.
            </p>
            <Link href="/backup-lab">
              <Button>Open Backup Lab</Button>
            </Link>
          </Card>

          <Card title="Recovery Lab">
            <p className="text-gray-600 mb-4">
              Practice recovery workflows using your backups.
            </p>
            <Link href="/recovery-lab">
              <Button>Open Recovery Lab</Button>
            </Link>
          </Card>

          <Card title="Scenarios">
            <p className="text-gray-600 mb-4">
              Run guided scenarios to test your self-custody skills.
            </p>
            <Link href="/scenarios">
              <Button>View Scenarios</Button>
            </Link>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

