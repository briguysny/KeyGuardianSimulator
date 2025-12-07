"use client";

import { Seed } from "@/core/models/seed";
import { Card } from "../common/Card";

interface SeedSummaryProps {
  seed: Seed;
}

export function SeedSummary({ seed }: SeedSummaryProps) {
  return (
    <Card title={`Seed: ${seed.id.slice(0, 8)}`}>
      <div className="space-y-2">
        <div>
          <span className="font-medium">Backup Scheme:</span>{" "}
          {seed.backupScheme.type === "mnemonic"
            ? "Mnemonic"
            : `Shamir ${seed.backupScheme.threshold}-of-${seed.backupScheme.totalShares}`}
        </div>
        <div>
          <span className="font-medium">Fingerprint:</span> {seed.fingerprint}
        </div>
        {seed.hasPassphrase && (
          <div>
            <span className="font-medium">Passphrase:</span> Protected
          </div>
        )}
        {seed.label && (
          <div>
            <span className="font-medium">Label:</span> {seed.label}
          </div>
        )}
      </div>
    </Card>
  );
}

