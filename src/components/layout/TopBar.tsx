"use client";

import { useUIStore } from "@/store/uiStore";
import { useSimulationStore } from "@/store/simulationStore";

export function TopBar() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const reset = useSimulationStore((s) => s.reset);
  const seedsCount = useSimulationStore((s) => Object.keys(s.seeds).length);
  const devicesCount = useSimulationStore((s) => Object.keys(s.devices).length);

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <button
        onClick={toggleSidebar}
        className="p-2 rounded hover:bg-gray-100"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-600">
          Seeds: {seedsCount} | Devices: {devicesCount}
        </div>
        <button
          onClick={reset}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
        >
          Reset Simulation
        </button>
      </div>
    </header>
  );
}

