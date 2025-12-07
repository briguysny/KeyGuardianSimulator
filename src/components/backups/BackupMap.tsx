"use client";

import { Backup, StorageLocation } from "@/core/models/backup";
import { Card } from "../common/Card";

interface BackupMapProps {
  backups: Backup[];
  locations: StorageLocation[];
}

export function BackupMap({ backups, locations }: BackupMapProps) {
  return (
    <Card title="Backup Locations">
      <div className="space-y-4">
        {locations.map((location) => {
          const locationBackups = backups.filter(
            (b) => b.locationId === location.id
          );
          return (
            <div key={location.id} className="p-4 border rounded">
              <div className="font-semibold">{location.label}</div>
              <div className="text-sm text-gray-600">
                Type: {location.type} | Backups: {locationBackups.length}
              </div>
              {location.riskTags.length > 0 && (
                <div className="mt-2 flex gap-2">
                  {location.riskTags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

