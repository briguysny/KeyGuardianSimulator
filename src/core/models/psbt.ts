import { PsbtId, WalletId, CosignerId, DeviceId } from "./types";
import { Utxo, TransactionOutput } from "./wallet";

export type PsbtStatus = "Draft" | "PartiallySigned" | "FullySigned" | "Broadcast";

export interface SignatureRecord {
  cosignerId: CosignerId;
  deviceId?: DeviceId;
  timestamp: number;
}

export interface Psbt {
  id: PsbtId;
  fromWalletId: WalletId;
  inputs: Utxo[];
  outputs: TransactionOutput[];
  requiredSignatures: number;
  collectedSignatures: SignatureRecord[];
  finalized: boolean;
  status: PsbtStatus;
  description?: string;
}
