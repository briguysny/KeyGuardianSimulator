"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { BackupMap } from "@/components/backups/BackupMap";
import { BackupItemCard } from "@/components/backups/BackupItemCard";
import { Button } from "@/components/common/Button";
import { useSimulationStore } from "@/store/simulationStore";

export default function BackupLabPage() {
  const backups = useSimulationStore((s) => Object.values(s.backups));
  const seeds = useSimulationStore((s) => Object.values(s.seeds));

  const handleCreateBackup = () => {
    // Placeholder: Create backup functionality
    console.log("Create backup clicked");
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Backup Lab</h1>
          <p className="text-gray-600">
            Design and manage backup strategies for your seeds. Practice
            creating backups on different media and storing them securely.
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Backup Management</h2>
              <Button onClick={handleCreateBackup} disabled={seeds.length === 0}>
                Create Backup
              </Button>
            </div>
            {seeds.length === 0 && (
              <p className="text-sm text-gray-500 mt-2">
                Create a seed first before creating backups.
              </p>
            )}
          </Card>

          {backups.length > 0 ? (
            <div>
              <h2 className="text-xl font-semibold mb-4">All Backups</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {backups.map((backup) => (
                  <BackupItemCard key={backup.id} backup={backup} />
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <p className="text-gray-600 text-center py-8">
                No backups yet. Create a backup to get started.
              </p>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}

