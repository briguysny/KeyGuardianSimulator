"use client";

import { Backup } from "@/core/models/backup";
import { Card } from "../common/Card";

interface BackupItemCardProps {
  backup: Backup;
}

export function BackupItemCard({ backup }: BackupItemCardProps) {
  return (
    <Card>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">{backup.medium} Backup</span>
          <span className="text-xs text-gray-500">
            {new Date(backup.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="text-sm text-gray-600">
          Seed ID: {backup.seedId.slice(0, 8)}...
        </div>
        {backup.note && (
          <div className="text-sm text-gray-600 mt-2">{backup.note}</div>
        )}
      </div>
    </Card>
  );
}

