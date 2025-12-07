"use client";

import { HardwareDevice, DeviceKind, DeviceDisplayState } from "@/core/models/device";

interface DeviceScreenProps {
  device: HardwareDevice;
}

export function DeviceScreen({ device }: DeviceScreenProps) {
  // Default to idle if no display state
  const display: DeviceDisplayState = device.display || { screen: "idle" };

  // Don't show screen for destroyed devices
  if (device.destroyed) {
    return (
      <div className="mt-3 p-3 bg-gray-900 rounded text-gray-500 text-center text-xs">
        Device destroyed
      </div>
    );
  }

  // Render based on device kind and screen state
  switch (device.kind) {
    case DeviceKind.SafeCard:
      return <SafeCardScreen display={display} />;
    case DeviceKind.TouchUSB:
      return <TouchUSBScreen display={display} />;
    case DeviceKind.StatelessQR:
      return <StatelessQRScreen display={display} />;
    case DeviceKind.GuardianService:
      return <GuardianServiceScreen display={display} />;
    default:
      return null;
  }
}

function SafeCardScreen({ display }: { display: DeviceDisplayState }) {
  const statusLabel = getStatusLabel(display.screen);
  return (
    <div className="mt-3 p-3 bg-gray-900 rounded text-gray-100 text-xs">
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold">SafeCard</div>
        <span className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
          {statusLabel}
        </span>
      </div>
      {renderScreenContent(display)}
    </div>
  );
}

function TouchUSBScreen({ display }: { display: DeviceDisplayState }) {
  return (
    <div className="mt-3 p-3 bg-gray-50 border-2 border-gray-300 rounded text-gray-800 text-xs">
      <div className="font-semibold mb-2 text-center">TouchUSB</div>
      {renderScreenContent(display)}
      {(display.screen === "confirm-psbt" || display.screen === "confirm-xpub") && (
        <div className="mt-3 flex gap-2 justify-center">
          <button
            className="px-3 py-1 bg-gray-300 rounded text-xs"
            disabled
            title="Approve on device (simulated)"
          >
            Approve
          </button>
          <button
            className="px-3 py-1 bg-gray-200 rounded text-xs"
            disabled
            title="Reject on device (simulated)"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}

function StatelessQRScreen({ display }: { display: DeviceDisplayState }) {
  return (
    <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded text-gray-700 text-xs">
      <div className="font-semibold mb-2 text-center">StatelessQR</div>
      {renderScreenContent(display)}
      {display.screen === "signed" && (
        <div className="mt-2 text-center text-gray-600">
          QR ready to show back to coordinator
        </div>
      )}
    </div>
  );
}

function GuardianServiceScreen({ display }: { display: DeviceDisplayState }) {
  return (
    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded text-blue-800 text-xs">
      <div className="font-semibold mb-2 text-center">GuardianService</div>
      {renderScreenContent(display)}
    </div>
  );
}

function getStatusLabel(screen: DeviceDisplayState["screen"]): string {
  switch (screen) {
    case "idle":
      return "Idle";
    case "show-seed":
      return "Showing Seed";
    case "confirm-xpub":
      return "Confirming xpub";
    case "confirm-receive-address":
      return "Showing Address";
    case "confirm-psbt":
      return "Confirming TX";
    case "signing":
      return "Signing";
    case "signed":
      return "Signed";
    case "error":
      return "Error";
    default:
      return "Unknown";
  }
}

function renderScreenContent(display: DeviceDisplayState) {
  switch (display.screen) {
    case "idle":
      return (
        <div className="text-center text-gray-400">
          <div>Ready</div>
        </div>
      );

    case "show-seed":
      return (
        <div className="space-y-2">
          <div className="text-center font-semibold">New Seed Created</div>
          <div className="text-center text-gray-400">Write down your words.</div>
          <div className="mt-2 text-center text-gray-500 text-xs">
            ••• word list hidden in sim •••
          </div>
        </div>
      );

    case "confirm-xpub":
      return (
        <div className="space-y-1 text-center">
          <div className="font-semibold">Export multisig xpub?</div>
          {display.walletName && (
            <div className="text-gray-400">Wallet: {display.walletName}</div>
          )}
          {display.path && (
            <div className="text-gray-500 text-xs">Path: {display.path}</div>
          )}
        </div>
      );

    case "confirm-receive-address":
      return (
        <div className="space-y-1 text-center">
          <div className="font-semibold">Receive Address</div>
          <div className="text-gray-400 break-all text-xs">
            {display.address}
          </div>
        </div>
      );

    case "confirm-psbt":
      return (
        <div className="space-y-1">
          <div className="text-center font-semibold">Send {display.summary.amountBtc} BTC</div>
          <div className="text-gray-400 text-xs">
            To: {display.summary.toAddress.slice(0, 12)}...
            {display.summary.toAddress.slice(-8)}
          </div>
          <div className="text-gray-500 text-xs">Fee: {display.summary.feeBtc} BTC</div>
          {display.summary.changeAddress && (
            <div className="text-gray-500 text-xs">
              Change: {display.summary.changeAddress.slice(0, 12)}...
            </div>
          )}
        </div>
      );

    case "signing":
      return (
        <div className="text-center">
          <div className="font-semibold">Signing...</div>
          {display.message && (
            <div className="text-gray-400 text-xs mt-1">{display.message}</div>
          )}
        </div>
      );

    case "signed":
      return (
        <div className="text-center">
          <div className="font-semibold text-green-400">✓ PSBT signed</div>
          {display.message && (
            <div className="text-gray-400 text-xs mt-1">{display.message}</div>
          )}
        </div>
      );

    case "error":
      return (
        <div className="text-center text-red-400">
          <div className="font-semibold">⚠ Error</div>
          <div className="text-xs mt-1">{display.message}</div>
        </div>
      );

    default:
      return <div className="text-center text-gray-400">Unknown state</div>;
  }
}
