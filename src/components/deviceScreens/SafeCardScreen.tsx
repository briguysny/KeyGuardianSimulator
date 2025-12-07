"use client";

import React from "react";
import { DeviceScreenFrame } from "./DeviceScreenFrame";

export type SafeCardScreenMode =
  | "welcome"
  | "create-seed-confirm"
  | "show-seed"
  | "confirm-backup"
  | "export-xpub"
  | "ready";

export interface SafeCardScreenProps {
  mode: SafeCardScreenMode;
  seedWords?: string[]; // Only shown in show-seed mode
  fingerprint?: string; // Shown in ready or export-xpub modes
}

export function SafeCardScreen({
  mode,
  seedWords,
  fingerprint,
}: SafeCardScreenProps) {
  const renderContent = () => {
    switch (mode) {
      case "welcome":
        return (
          <div className="space-y-3 text-center">
            <div className="text-sm font-semibold">SafeCard</div>
            <div className="text-xs text-gray-400">Ready to initialize</div>
            <div className="pt-2">
              <div className="text-xs">Press any button to begin</div>
            </div>
          </div>
        );

      case "create-seed-confirm":
        return (
          <div className="space-y-4">
            <div className="text-sm font-semibold text-center">
              Generate New Seed?
            </div>
            <div className="text-xs text-gray-400 text-center">
              This will create a new recovery phrase
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <div className="px-3 py-1 bg-gray-700 rounded text-xs">Yes</div>
              <div className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-500">
                No
              </div>
            </div>
          </div>
        );

      case "show-seed":
        // Show placeholder words, not real seed
        const displayWords = seedWords && seedWords.length > 0
          ? seedWords.slice(0, 4)
          : ["word1", "word2", "word3", "word4"];
        
        return (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-center">
              Recovery Phrase
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {displayWords.map((word, idx) => (
                <div
                  key={idx}
                  className="bg-gray-800 px-2 py-1 rounded text-center"
                >
                  {idx + 1}. {word}
                </div>
              ))}
            </div>
            <div className="text-xs text-gray-500 text-center pt-1">
              ... (12 more words)
            </div>
            <div className="text-xs text-gray-400 text-center">
              Write this down securely
            </div>
          </div>
        );

      case "confirm-backup":
        return (
          <div className="space-y-3 text-center">
            <div className="text-sm font-semibold">Backup Confirmed?</div>
            <div className="text-xs text-gray-400">
              Have you written down your recovery phrase?
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <div className="px-3 py-1 bg-gray-700 rounded text-xs">Yes</div>
              <div className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-500">
                No
              </div>
            </div>
          </div>
        );

      case "export-xpub":
        return (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-center">
              Export Public Key
            </div>
            <div className="text-xs text-gray-400 text-center break-all">
              {fingerprint || "fp6a246351"}
            </div>
            <div className="text-xs text-gray-500 text-center pt-1">
              Exporting to coordinator...
            </div>
          </div>
        );

      case "ready":
        return (
          <div className="space-y-3 text-center">
            <div className="text-sm font-semibold">✓ Ready</div>
            <div className="text-xs text-gray-400">
              Device initialized
            </div>
            {fingerprint && (
              <div className="text-xs text-gray-500 pt-1">
                Fingerprint: {fingerprint}
              </div>
            )}
          </div>
        );

      default:
        return <div className="text-xs text-gray-500">Unknown mode</div>;
    }
  };

  return <DeviceScreenFrame title="SafeCard">{renderContent()}</DeviceScreenFrame>;
}

