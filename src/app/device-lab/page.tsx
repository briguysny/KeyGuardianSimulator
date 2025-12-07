"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { DeviceCard } from "@/components/devices/DeviceCard";
import { DeviceScreen } from "@/components/devices/DeviceScreen";
import { Button } from "@/components/common/Button";
import { useSimulationStore } from "@/store/simulationStore";
import { useState } from "react";

export default function DeviceLabPage() {
  const devices = useSimulationStore((s) => Object.values(s.devices));
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  const handleAddDevice = () => {
    // Placeholder: Add device functionality
    console.log("Add device clicked");
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Device Lab</h1>
          <p className="text-gray-600">
            Simulate hardware wallet setup, initialization, and operations.
            Practice with different device types and capabilities.
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Available Devices</h2>
              <Button onClick={handleAddDevice}>Add Device</Button>
            </div>
          </Card>

          {devices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {devices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  onClick={() => setSelectedDevice(device.id)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <p className="text-gray-600 text-center py-8">
                No devices yet. Add a device to get started.
              </p>
            </Card>
          )}

          {selectedDevice && (
            <DeviceScreen title="Device Interface">
              <div className="space-y-4">
                <p>Device operations will be simulated here.</p>
                <Button onClick={() => setSelectedDevice(null)}>Close</Button>
              </div>
            </DeviceScreen>
          )}
        </div>
      </div>
    </AppShell>
  );
}

