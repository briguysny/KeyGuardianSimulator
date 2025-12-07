"use client";

import { useSimulationStore } from "@/store/simulationStore";
import { Card } from "./Card";

export function EventLog() {
  const logs = useSimulationStore((s) => s.logs);

  const getLogColor = (kind: string) => {
    switch (kind) {
      case "INFO":
        return "text-blue-600";
      case "WARN":
        return "text-yellow-600";
      case "ERROR":
        return "text-red-600";
      case "FUNDS_LOST":
        return "text-red-800 font-bold";
      case "FUNDS_SAVED":
        return "text-green-800 font-bold";
      default:
        return "text-gray-600";
    }
  };

  const getLogIcon = (kind: string) => {
    switch (kind) {
      case "INFO":
        return "ℹ️";
      case "WARN":
        return "⚠️";
      case "ERROR":
        return "❌";
      case "FUNDS_LOST":
        return "💸";
      case "FUNDS_SAVED":
        return "✅";
      default:
        return "•";
    }
  };

  // Show logs in reverse chronological order (newest first)
  const reversedLogs = [...logs].reverse();

  return (
    <Card title="Event Log">
      <div className="max-h-96 overflow-y-auto space-y-2">
        {reversedLogs.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-4">
            No events yet. Start a scenario to see events.
          </p>
        ) : (
          reversedLogs.map((log, index) => (
            <div
              key={`${log.timestamp}-${index}`}
              className="p-2 border-b border-gray-100 text-sm"
            >
              <div className="flex items-start gap-2">
                <span className="text-lg">{getLogIcon(log.kind)}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={getLogColor(log.kind)}>{log.kind}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-gray-700 mt-1">{log.message}</p>
                  {log.context && (
                    <details className="mt-1">
                      <summary className="text-xs text-gray-500 cursor-pointer">
                        Details
                      </summary>
                      <pre className="text-xs bg-gray-50 p-2 mt-1 rounded overflow-x-auto">
                        {JSON.stringify(log.context, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

