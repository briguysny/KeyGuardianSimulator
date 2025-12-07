"use client";

import { Psbt } from "@/core/models/psbt";
import { Wallet } from "@/core/models/wallet";
import { Card } from "../common/Card";

interface PSBTDetailsProps {
  psbt: Psbt;
  wallet: Wallet;
}

export function PSBTDetails({ psbt, wallet }: PSBTDetailsProps) {
  const totalInput = psbt.inputs.reduce((sum, u) => sum + u.amountSats, 0);
  const totalOutput = psbt.outputs.reduce((sum, o) => sum + o.amountSats, 0);
  const fee = totalInput - totalOutput;

  const formatBTC = (sats: number) => {
    return (sats / 100000000).toFixed(8);
  };

  return (
    <Card title="Transaction Details">
      <div className="space-y-4">
        {/* Inputs */}
        <div>
          <h4 className="font-semibold text-sm mb-2">Inputs ({psbt.inputs.length})</h4>
          <div className="bg-gray-50 p-3 rounded">
            <div className="text-sm">
              <span className="font-mono">{formatBTC(totalInput)}</span> BTC
            </div>
            <div className="text-xs text-gray-500 mt-1">
              From vault UTXOs
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div>
          <h4 className="font-semibold text-sm mb-2">Outputs ({psbt.outputs.length})</h4>
          <div className="space-y-2">
            {psbt.outputs.map((output, index) => {
              const isChange = output.isChange && output.toWalletId === wallet.id;
              return (
                <div
                  key={index}
                  className={`p-3 rounded ${
                    isChange ? "bg-blue-50" : "bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-mono">
                        {formatBTC(output.amountSats)} BTC
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {isChange ? (
                          <span className="text-blue-700">Change to vault</span>
                        ) : output.toExternalAddress ? (
                          <span>To recipient</span>
                        ) : (
                          <span>To wallet</span>
                        )}
                      </div>
                    </div>
                    {isChange && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        Change
                      </span>
                    )}
                  </div>
                  {output.toExternalAddress && (
                    <div className="text-xs font-mono text-gray-400 mt-1 truncate">
                      {output.toExternalAddress}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Fee */}
        <div className="border-t pt-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Network Fee:</span>
            <span className="font-mono font-semibold">{formatBTC(fee)} BTC</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            ({fee.toLocaleString()} sats)
          </div>
        </div>
      </div>
    </Card>
  );
}

