import { SeedId, ShareId, LocationId, DeviceId, WalletId, BackupId } from "./types";

export type BackupScheme =
  | { type: "mnemonic" }
  | {
      type: "shamir";
      threshold: number;
      totalShares: number;
      shares: ShamirShare[];
    };

export interface ShamirShare {
  id: ShareId;
  location: LocationId;
  label?: string;
  destroyed: boolean;
}

export type SeedStatus = "active" | "lost" | "recovered";

export interface Seed {
  id: SeedId;
  label?: string;
  hasPassphrase: boolean;
  backupScheme: BackupScheme;
  fingerprint: string; // Fake but stable identifier
  createdAt: number;
  // Lifecycle tracking
  deviceIds: DeviceId[]; // Devices that currently hold or have held this seed
  walletIds: WalletId[]; // Wallets derived from this seed (single-sig)
  backupIds: BackupId[]; // Backups that protect this seed
  status: SeedStatus; // Lifecycle status
}
