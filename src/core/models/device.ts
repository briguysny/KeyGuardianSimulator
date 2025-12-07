import { DeviceId, SeedId } from "./types";

export enum DeviceKind {
  SafeCard = "SafeCard", // SD airgapped
  StatelessQR = "StatelessQR", // camera, stateless
  TouchUSB = "TouchUSB", // USB device, Shamir capable
  GuardianService = "GuardianService", // remote cosigner
}

export type DeviceStatus = "blank" | "initialized" | "backed_up" | "lost" | "restored";

export type BaseDeviceDisplay =
  | { screen: "idle" }
  | { screen: "show-seed"; seedId: SeedId; wordsPreview: string[] }
  | { screen: "confirm-xpub"; walletName?: string; path?: string }
  | { screen: "confirm-receive-address"; address: string }
  | {
      screen: "confirm-psbt";
      summary: {
        toAddress: string;
        amountBtc: string;
        feeBtc: string;
        changeAddress?: string;
      };
    }
  | { screen: "signing"; message?: string }
  | { screen: "signed"; message?: string }
  | { screen: "error"; message: string };

export type DeviceDisplayState = BaseDeviceDisplay;

export interface DeviceBase {
  id: DeviceId;
  kind: DeviceKind;
  label: string;
  seedId?: SeedId; // If device holds a key; absent for pure service
  supportsPassphrase: boolean;
  supportsShamir: boolean;
  stateless: boolean;
  connectionModes: ("USB" | "SD" | "QR" | "Service")[];
  destroyed: boolean;
  canSign: boolean;
  status: DeviceStatus; // Device lifecycle status
  display?: DeviceDisplayState; // UI display state for micro-screen
}

export type HardwareDevice = DeviceBase;
