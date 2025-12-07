"use client";

import { Psbt } from "@/core/models/psbt";
import { Wallet } from "@/core/models/wallet";
import { HardwareDevice, DeviceKind } from "@/core/models/device";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { useSimulationStore } from "@/store/simulationStore";

interface PSBTSignerPanelProps {
  psbt: Psbt;
  wallet: Wallet;
  onSign: (deviceId: string) => void;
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

export function PSBTSignerPanel({ psbt, wallet, onSign }: PSBTSignerPanelProps) {
  const devices = useSimulationStore((s) => s.devices);

  // Get all cosigner devices for this wallet
  const cosignerDevices: (HardwareDevice & { cosignerId: string })[] = wallet.policy.cosigners
    .map((cosigner) => {
      if (!cosigner.deviceId) return null;
      const device = devices[cosigner.deviceId];
      if (!device) return null;
      return { ...device, cosignerId: cosigner.id };
    })
    .filter((d): d is HardwareDevice & { cosignerId: string } => d !== null);

  // Check which devices have signed
  const signedCosignerIds = new Set(
    psbt.collectedSignatures.map((sig) => sig.cosignerId)
  );

  const isFullySigned = psbt.collectedSignatures.length >= psbt.requiredSignatures;
  const canSignMore = !isFullySigned && !psbt.finalized;

  return (
    <Card title="Sign with Devices">
      <div className="space-y-3">
        <div className="text-sm text-gray-600 mb-4">
          Collect <strong>{psbt.requiredSignatures}</strong> signatures from any of the{" "}
          {cosignerDevices.length} devices:
        </div>

        {cosignerDevices.map((device) => {
          const hasSigned = signedCosignerIds.has(device.cosignerId);
          const canSign = canSignMore && !hasSigned && !device.destroyed && device.canSign;

          return (
            <div
              key={device.id}
              className={`p-4 border rounded ${
                hasSigned
                  ? "border-green-300 bg-green-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-semibold">{device.label}</div>
                  <div className="text-sm text-gray-600">
                    {getDeviceKindLabel(device.kind)}
                  </div>
                </div>
                {hasSigned && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                    ✓ Signed
                  </span>
                )}
              </div>

              <div className="text-xs text-gray-500 mb-2">
                Fingerprint: {device.seedId ? devices[device.id]?.seedId?.slice(0, 8) : "N/A"}...
              </div>

              <Button
                onClick={() => onSign(device.id)}
                disabled={!canSign}
                variant={hasSigned ? "secondary" : "primary"}
                className="w-full"
              >
                {hasSigned
                  ? "Already Signed"
                  : device.destroyed
                  ? "Device Destroyed"
                  : !device.canSign
                  ? "Cannot Sign"
                  : isFullySigned
                  ? "PSBT Fully Signed"
                  : `Sign with ${device.label}`}
              </Button>
            </div>
          );
        })}

        {isFullySigned && (
          <div className="mt-4 p-3 bg-green-100 text-green-800 rounded text-sm text-center">
            ✓ PSBT is fully signed and ready to finalize
          </div>
        )}
      </div>
    </Card>
  );
}

