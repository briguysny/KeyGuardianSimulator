"use client";

import { useSimulationStore } from "@/store/simulationStore";
import { Card } from "../common/Card";
import { DeviceKind } from "@/core/models/device";
import { DeviceScreen } from "./DeviceScreen";

export function DeviceList() {
  const devices = useSimulationStore((s) => s.devices);

  const deviceArray = Object.values(devices);

  const getDeviceKindLabel = (kind: DeviceKind): string => {
    switch (kind) {
      case DeviceKind.SafeCard:
        return "SafeCard (SD Airgapped)";
      case DeviceKind.StatelessQR:
        return "StatelessQR (Camera QR)";
      case DeviceKind.TouchUSB:
        return "TouchUSB (USB Device)";
      case DeviceKind.GuardianService:
        return "GuardianService (Remote)";
      default:
        return kind;
    }
  };

  return (
    <Card title="Devices">
      {deviceArray.length === 0 ? (
        <p className="text-gray-600 text-sm text-center py-4">
          No devices yet. Start a scenario to create devices.
        </p>
      ) : (
        <div className="space-y-3">
          {deviceArray.map((device) => (
            <div
              key={device.id}
              className={`p-3 border rounded ${
                device.destroyed
                  ? "border-red-300 bg-red-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{device.label}</h4>
                <div className="flex gap-2">
                  {device.destroyed && (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                      Destroyed
                    </span>
                  )}
                  {device.canSign && !device.destroyed && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                      Ready
                    </span>
                  )}
                </div>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Type: {getDeviceKindLabel(device.kind)}</div>
                {device.seedId && (
                  <div className="text-xs text-gray-500">
                    Has seed: {device.seedId.slice(0, 8)}...
                  </div>
                )}
                <div className="text-xs text-gray-500">
                  Connection: {device.connectionModes.join(", ")}
                </div>
              </div>
              <DeviceScreen device={device} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

