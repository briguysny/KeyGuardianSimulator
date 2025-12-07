"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { useParams, useRouter } from "next/navigation";
import { useSimulationStore } from "@/store/simulationStore";

export default function ScenarioPage() {
  const params = useParams();
  const router = useRouter();
  const scenarioId = params.id as string;
  const scenarioRuns = useSimulationStore((s) => s.scenarioRuns);
  const activeScenarioRunId = useSimulationStore((s) => s.activeScenarioRunId);

  const handleStartScenario = () => {
    // Placeholder: Start scenario functionality
    console.log("Start scenario", scenarioId);
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Button onClick={() => router.push("/scenarios")} variant="secondary">
            ← Back to Scenarios
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Scenario: {scenarioId}</h1>
          <p className="text-gray-600">
            Run a guided scenario to test your self-custody skills.
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Scenario Details</h2>
              <Button onClick={handleStartScenario}>Start Scenario</Button>
            </div>
            <div className="mt-4 space-y-2 text-gray-600">
              <p>Scenario content will be displayed here.</p>
              <p>This is a placeholder for the scenario runner interface.</p>
            </div>
          </Card>

          {activeScenarioRunId && (
            <Card title="Active Scenario Run">
              <p className="text-gray-600">
                Scenario run ID: {activeScenarioRunId}
              </p>
            </Card>
          )}

          {scenarioRuns.length > 0 && (
            <Card title="Previous Runs">
              <div className="space-y-2">
                {scenarioRuns.map((run) => (
                  <div key={run.id} className="p-3 bg-gray-50 rounded">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{run.scenarioId}</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        run.outcome === "Success"
                          ? "bg-green-100 text-green-800"
                          : run.outcome === "Failure"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {run.outcome}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      Started: {new Date(run.startedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}

