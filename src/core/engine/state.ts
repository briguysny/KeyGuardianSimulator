import { SeedId, DeviceId, WalletId, PsbtId, ScenarioId, BackupId } from "../models/types";
import { Seed } from "../models/seed";
import { HardwareDevice } from "../models/device";
import { Wallet } from "../models/wallet";
import { Psbt } from "../models/psbt";
import { ScenarioRuntime } from "../models/scenario";
import { Backup } from "../models/backup";

export interface SimulationLogEntry {
  timestamp: number;
  kind: "INFO" | "WARN" | "ERROR" | "FUNDS_LOST" | "FUNDS_SAVED";
  message: string;
  context?: any;
}

export interface SimulationState {
  seeds: Record<SeedId, Seed>;
  devices: Record<DeviceId, HardwareDevice>;
  wallets: Record<WalletId, Wallet>;
  psbts: Record<PsbtId, Psbt>;
  backups: Record<BackupId, Backup>;
  scenarios: Record<ScenarioId, ScenarioRuntime>;
  currentScenarioId?: ScenarioId;
  logs: SimulationLogEntry[];
}

export function createInitialState(): SimulationState {
  return {
    seeds: {},
    devices: {},
    wallets: {},
    psbts: {},
    backups: {},
    scenarios: {},
    currentScenarioId: undefined,
    logs: [],
  };
}

