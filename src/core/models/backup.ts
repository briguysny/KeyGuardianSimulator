import { SeedId, LocationId, BackupId } from "./types";

export type BackupMedium = "Paper" | "Steel" | "Digital" | "ShamirShard";

export type StorageLocationType =
  | "HomeSafe"
  | "BankVault"
  | "TrustedPerson"
  | "Office"
  | "Other";

export interface StorageLocation {
  id: LocationId;
  label: string;
  type: StorageLocationType;
  riskTags: string[];
}

export interface Backup {
  id: BackupId;
  seedId: SeedId;
  medium: BackupMedium;
  locationId: LocationId;
  createdAt: number;
  note?: string;
  label?: string; // e.g., "Paper card in home safe"
  locationHint?: string; // Optional location description
}
