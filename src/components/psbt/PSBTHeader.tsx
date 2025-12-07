"use client";

import { Psbt } from "@/core/models/psbt";
import { Wallet } from "@/core/models/wallet";
import { Card } from "../common/Card";

interface PSBTHeaderProps {
  psbt: Psbt;
  wallet: Wallet;
}

export function PSBTHeader({ psbt, wallet }: PSBTHeaderProps) {
  const getStatusLabel = () => {
    if (psbt.finalized) return "Finalized";
    if (psbt.status === "FullySigned") return "Fully Signed";
    if (psbt.status === "PartiallySigned") return "Partially Signed";
    return "Unsigned";
  };

  const getStatusColor = () => {
    if (psbt.finalized) return "bg-green-100 text-green-800";
    if (psbt.status === "FullySigned") return "bg-blue-100 text-blue-800";
    if (psbt.status === "PartiallySigned") return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <Card>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{wallet.policy.name}</h3>
          <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor()}`}>
            {getStatusLabel()}
          </span>
        </div>
        <div className="text-sm text-gray-600">
          <div>
            Signatures:{" "}
            <span className="font-semibold">
              {psbt.collectedSignatures.length} / {psbt.requiredSignatures}
            </span>
          </div>
          {psbt.description && (
            <div className="mt-1 text-xs text-gray-500">{psbt.description}</div>
          )}
        </div>
      </div>
    </Card>
  );
}

