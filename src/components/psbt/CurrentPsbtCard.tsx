"use client";

import { useSimulationStore } from "@/store/simulationStore";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { WalletType } from "@/core/models/wallet";
import { DeviceKind } from "@/core/models/device";

export function CurrentPsbtCard() {
  const dispatch = useSimulationStore((s) => s.dispatch);
  const wallets = useSimulationStore((s) => Object.values(s.wallets));
  const psbts = useSimulationStore((s) => Object.values(s.psbts));
  const devices = useSimulationStore((s) => s.devices);

  // Find the vault wallet (2-of-3 multisig)
  const vaultWallet = wallets.find(
    (w) =>
      w.policy.type === WalletType.MultiSig &&
      w.policy.name.includes("Vault") &&
      w.policy.m === 2 &&
      w.policy.n === 3
  );

  if (!vaultWallet) return null;

  // Find the most recent unfinalized PSBT for the vault
  const vaultPsbt = psbts
    .filter((p) => p.fromWalletId === vaultWallet.id && !p.finalized)
    .sort((a, b) => b.collectedSignatures.length - a.collectedSignatures.length)[0];

  if (!vaultPsbt) return null;

  const formatBTC = (sats: number) => {
    return (sats / 100000000).toFixed(8);
  };

  const totalInput = vaultPsbt.inputs.reduce((sum, u) => sum + u.amountSats, 0);
  const totalOutput = vaultPsbt.outputs.reduce((sum, o) => sum + o.amountSats, 0);
  const fee = totalInput - totalOutput;

  const isFullySigned = vaultPsbt.collectedSignatures.length >= vaultPsbt.requiredSignatures;
  const canFinalize = isFullySigned && !vaultPsbt.finalized;

  const handleSign = (deviceId: string) => {
    dispatch({
      type: "DEVICE_SIGN_PSBT",
      deviceId,
      psbtId: vaultPsbt.id,
    });
  };

  const handleFinalize = () => {
    dispatch({
      type: "FINALIZE_PSBT",
      psbtId: vaultPsbt.id,
    });
  };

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

  // Get cosigner devices
  const cosignerDevices = vaultWallet.policy.cosigners
    .map((cosigner) => {
      if (!cosigner.deviceId) return null;
      const device = devices[cosigner.deviceId];
      if (!device) return null;
      return { ...device, cosignerId: cosigner.id };
    })
    .filter((d) => d !== null);

  const signedCosignerIds = new Set(
    vaultPsbt.collectedSignatures.map((sig) => sig.cosignerId)
  );

  return (
    <Card title="Current Transaction">
      <div className="space-y-4">
        {/* Wallet Info */}
        <div>
          <div className="text-sm font-semibold text-gray-700">
            Source: {vaultWallet.policy.name}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {vaultPsbt.collectedSignatures.length} / {vaultPsbt.requiredSignatures} signatures
            collected
          </div>
        </div>

        {/* Outputs */}
        <div>
          <div className="text-sm font-semibold mb-2">Outputs:</div>
          <div className="space-y-2">
            {vaultPsbt.outputs.map((output, index) => {
              const isChange = output.isChange && output.toWalletId === vaultWallet.id;
              return (
                <div
                  key={index}
                  className={`p-2 rounded text-sm ${
                    isChange ? "bg-blue-50" : "bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{formatBTC(output.amountSats)} BTC</span>
                    <span className="text-xs text-gray-600">
                      {isChange ? "Change back to vault" : "External recipient"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fee */}
        <div className="border-t pt-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Network Fee:</span>
            <span className="font-mono">{formatBTC(fee)} BTC</span>
          </div>
        </div>

        {/* Signers */}
        <div>
          <div className="text-sm font-semibold mb-2">Signers:</div>
          <div className="space-y-2">
            {cosignerDevices.map((device) => {
              const hasSigned = signedCosignerIds.has(device.cosignerId);
              const canSign =
                !isFullySigned && !hasSigned && !device.destroyed && device.canSign;

              return (
                <div
                  key={device.id}
                  className={`p-2 border rounded text-sm ${
                    hasSigned ? "border-green-300 bg-green-50" : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{device.label}</div>
                      <div className="text-xs text-gray-500">
                        {getDeviceKindLabel(device.kind)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {hasSigned && (
                        <span className="text-xs text-green-700 font-medium">✓ Signed</span>
                      )}
                      {canSign && (
                        <Button
                          onClick={() => handleSign(device.id)}
                          variant="primary"
                          className="text-xs py-1 px-2"
                        >
                          Sign with {device.label.split(" ")[0]}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Finalize Button */}
        {canFinalize && (
          <div className="border-t pt-3">
            <Button onClick={handleFinalize} variant="primary" className="w-full">
              Finalize & Broadcast
            </Button>
          </div>
        )}

        {vaultPsbt.finalized && (
          <div className="p-3 bg-green-100 text-green-800 rounded text-sm text-center">
            ✓ Transaction finalized and broadcast
          </div>
        )}
      </div>
    </Card>
  );
}

