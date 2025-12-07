"use client";

import { WalletPolicy } from "@/core/models/wallet";
import { Card } from "../common/Card";

interface WalletPolicySummaryProps {
  policy: WalletPolicy;
}

export function WalletPolicySummary({ policy }: WalletPolicySummaryProps) {
  return (
    <Card title={policy.name}>
      <div className="space-y-2">
        <div>
          <span className="font-medium">Type:</span> {policy.type}
        </div>
        {policy.type === "Multisig" && (
          <div>
            <span className="font-medium">Signatures:</span> {policy.m} of {policy.n}
          </div>
        )}
        <div>
          <span className="font-medium">Devices:</span> {policy.deviceIds.length}
        </div>
        {policy.descriptorSummary && (
          <div className="mt-4 p-2 bg-gray-50 rounded text-sm font-mono">
            {policy.descriptorSummary}
          </div>
        )}
      </div>
    </Card>
  );
}

