import { WalletId, DeviceId, CosignerId, SeedId } from "./types";

export enum WalletType {
  SingleSig = "SingleSig",
  MultiSig = "MultiSig",
}

export interface CosignerRef {
  id: CosignerId;
  deviceId?: DeviceId; // hardware or GuardianService
  xpubStub: string; // Fake xpub identifier
  fingerprint: string; // Stable identifier
}

export interface WalletPolicy {
  walletId: WalletId;
  type: WalletType;
  name: string;
  m?: number; // Threshold for multisig
  n?: number; // Number of cosigners
  cosigners: CosignerRef[]; // Empty for single-sig
  descriptorStub: string; // Human-readable descriptor-like string
}

export interface Wallet {
  id: WalletId;
  policy: WalletPolicy;
  primaryDeviceId?: DeviceId; // Single-sig hardware
  utxos: Utxo[];
  balanceSats: number;
  // Seed linkage for single-sig wallets
  seedId?: SeedId; // The seed that controls this wallet (single-sig)
  // For multisig (optional for now)
  cosignerSeedIds?: SeedId[]; // Seeds for each cosigner
  cosignerDeviceIds?: DeviceId[]; // Devices for each cosigner
}

export interface Utxo {
  id: string;
  walletId: WalletId;
  amountSats: number;
  label?: string;
  spent: boolean;
}

export interface TransactionOutput {
  toWalletId?: WalletId; // Internal transfer
  toExternalAddress?: string;
  amountSats: number;
  isChange: boolean;
}

export interface TransactionIntent {
  fromWalletId: WalletId;
  outputs: TransactionOutput[];
  feeSats: number;
}
