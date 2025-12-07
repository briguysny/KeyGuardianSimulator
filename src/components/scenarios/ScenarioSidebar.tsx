"use client";

import { scenarios } from "@/content/scenarios";
import { useSimulationStore } from "@/store/simulationStore";
import { ScenarioDefinition } from "@/core/models/scenario";
import { Card } from "../common/Card";
import { Button } from "../common/Button";

export function ScenarioSidebar() {
  const currentScenarioId = useSimulationStore((s) => s.currentScenarioId);
  const startScenario = useSimulationStore((s) => s.startScenario);
  const reset = useSimulationStore((s) => s.reset);

  const handleStartScenario = (scenario: ScenarioDefinition) => {
    reset(); // Reset state before starting new scenario
    startScenario(scenario);
  };

  return (
    <Card title="Scenarios">
      <div className="space-y-3">
        {scenarios.map((scenario) => {
          const isActive = currentScenarioId === scenario.id;
          return (
            <div
              key={scenario.id}
              className={`p-3 border rounded ${
                isActive
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <h3 className="font-semibold text-sm mb-1">{scenario.title}</h3>
              <p className="text-xs text-gray-600 mb-2">{scenario.description}</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleStartScenario(scenario)}
                  variant={isActive ? "primary" : "secondary"}
                  className="text-xs py-1 px-2"
                >
                  {isActive ? "Restart" : "Start"}
                </Button>
                {scenario.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {scenario.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 bg-gray-100 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

