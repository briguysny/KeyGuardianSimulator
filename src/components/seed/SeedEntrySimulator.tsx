"use client";

import { useState } from "react";
import { Card } from "../common/Card";
import { Button } from "../common/Button";

export function SeedEntrySimulator() {
  const [words, setWords] = useState<string[]>([]);

  const handleCreateSeed = () => {
    // Placeholder: Generate mock seed words for practice
    // In a real scenario, seeds are created through devices
    const mockWords = Array.from(
      { length: 12 },
      (_, i) => `word${String(i + 1).padStart(2, "0")}`
    );
    setWords(mockWords);
  };

  return (
    <Card title="Seed Entry Simulator">
      <div className="space-y-4">
        <p className="text-gray-600">
          Practice entering and verifying seed phrases in a safe environment.
          Note: In scenarios, seeds are created through device setup.
        </p>
        <Button onClick={handleCreateSeed}>Generate Test Seed Words</Button>
        {words.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded">
            <p className="text-sm font-medium mb-2">Practice Seed Words:</p>
            <div className="grid grid-cols-3 gap-2">
              {words.map((word, i) => (
                <div key={i} className="p-2 bg-white rounded text-sm">
                  {i + 1}. {word}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

