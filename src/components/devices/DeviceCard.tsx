"use client";

import { HardwareDevice, DeviceKind } from "@/core/models/device";
import { Card } from "../common/Card";
import { DeviceScreen } from "./DeviceScreen";

interface DeviceCardProps {
  device: HardwareDevice;
  onClick?: () => void;
}

const getDeviceKindLabel = (kind: DeviceKind): string => {
  switch (kind) {
    case DeviceKind.SafeCard:
      return "SafeCard";
    case DeviceKind.StatelessQR:
      return "StatelessQR";
    case DeviceKind.TouchUSB:
      return "TouchUSB";
    case DeviceKind.GuardianService:
      return "GuardianService";
    default:
      return kind;
  }
};

export function DeviceCard({ device, onClick }: DeviceCardProps) {
  return (
    <Card
      className={`cursor-pointer hover:shadow-lg transition-shadow ${
        onClick ? "" : ""
      }`}
      onClick={onClick}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">{device.label}</h4>
          <span
            className={`px-2 py-1 rounded text-xs ${
              device.canSign && !device.destroyed
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {device.destroyed ? "Destroyed" : device.canSign ? "Ready" : "Not Ready"}
          </span>
        </div>
        <div className="text-sm text-gray-600">
          <div>Type: {getDeviceKindLabel(device.kind)}</div>
          {device.destroyed && (
            <div className="text-red-600 font-medium">⚠️ Destroyed</div>
          )}
        </div>
        <DeviceScreen device={device} />
      </div>
    </Card>
  );
}

