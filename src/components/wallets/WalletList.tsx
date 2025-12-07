"use client";

import { useSimulationStore } from "@/store/simulationStore";
import { Card } from "../common/Card";
import { WalletType } from "@/core/models/wallet";

export function WalletList() {
  const wallets = useSimulationStore((s) => s.wallets);

  // Filter out duplicates by ID (safeguard in case duplicates exist in state)
  const walletArray = Object.values(wallets).filter(
    (wallet, index, self) => index === self.findIndex((w) => w.id === wallet.id)
  );

  return (
    <Card title="Wallets">
      {walletArray.length === 0 ? (
        <p className="text-gray-600 text-sm text-center py-4">
          No wallets yet. Start a scenario to create wallets.
        </p>
      ) : (
        <div className="space-y-3">
          {walletArray.map((wallet) => (
            <div
              key={wallet.id}
              className="p-3 border border-gray-200 rounded hover:border-gray-300"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{wallet.policy.name}</h4>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    wallet.policy.type === WalletType.SingleSig
                      ? "bg-blue-100 text-blue-800"
                      : "bg-purple-100 text-purple-800"
                  }`}
                >
                  {wallet.policy.type === WalletType.SingleSig
                    ? "Single-Sig"
                    : `${wallet.policy.m}-of-${wallet.policy.n} Multisig`}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <div>
                  Balance:{" "}
                  <span className="font-mono font-semibold">
                    {(wallet.balanceSats / 100000000).toFixed(8)} BTC
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  UTXOs: {wallet.utxos.filter((u) => !u.spent).length} available
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

