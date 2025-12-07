import { DeviceId, WalletId, PsbtId, ScenarioId, SeedId, ShareId, BackupId } from "../models/types";
import { BackupScheme } from "../models/seed";
import { TransactionIntent } from "../models/wallet";
import { BackupMedium } from "../models/backup";

export type BackupSchemeInput =
  | { type: "mnemonic" }
  | { type: "shamir"; threshold: number; totalShares: number };

export interface MultiSigCreationParams {
  name: string;
  m: number;
  n: number;
  deviceIds: DeviceId[];
}

export interface RestoreParams {
  seedId?: SeedId;
  shareIds?: ShareId[];
  targetDeviceId?: DeviceId;
  walletName?: string;
}

export type EngineAction =
  | { type: "INIT_SCENARIO"; scenarioId: ScenarioId }
  | {
      type: "DEVICE_GENERATE_SEED";
      deviceId: DeviceId;
      backupScheme: BackupSchemeInput;
    }
  | {
      type: "CREATE_BACKUP";
      deviceId?: DeviceId;
      seedId?: SeedId;
      method: BackupMedium;
      label?: string;
      locationHint?: string;
    }
  | {
      type: "CREATE_WALLET_FROM_DEVICE";
      deviceId: DeviceId;
      walletName: string;
    }
  | {
      type: "CREATE_MULTISIG_WALLET";
      params: MultiSigCreationParams;
    }
  | { type: "FUND_WALLET"; walletId: WalletId; amountSats: number }
  | { type: "CREATE_PSBT"; intent: TransactionIntent }
  | { type: "DEVICE_SIGN_PSBT"; deviceId: DeviceId; psbtId: PsbtId }
  | { type: "FINALIZE_PSBT"; psbtId: PsbtId }
  | { type: "APPLY_INCIDENT"; scenarioId: ScenarioId; incidentId: string }
  | { type: "DESTROY_DEVICE"; deviceId: DeviceId }
  | { type: "DESTROY_SHAMIR_SHARE"; shareId: ShareId }
  | {
      type: "RESTORE_WALLET_FROM_BACKUP";
      params: RestoreParams;
    }
  | {
      type: "ADVANCE_SCENARIO_STEP";
      scenarioId: ScenarioId;
      userChoice?: string;
    };

