"use client";

import { Psbt } from "@/core/models/psbt";
import { Wallet } from "@/core/models/wallet";
import { PSBTHeader } from "./PSBTHeader";
import { PSBTDetails } from "./PSBTDetails";
import { PSBTSignerPanel } from "./PSBTSignerPanel";

interface PSBTViewProps {
  psbt: Psbt;
  wallet: Wallet;
  onSign: (deviceId: string) => void;
}

export function PSBTView({ psbt, wallet, onSign }: PSBTViewProps) {
  return (
    <div className="space-y-6">
      <PSBTHeader psbt={psbt} wallet={wallet} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PSBTDetails psbt={psbt} wallet={wallet} />
        <PSBTSignerPanel psbt={psbt} wallet={wallet} onSign={onSign} />
      </div>
    </div>
  );
}

