"use client";

import React from "react";

export interface DeviceScreenFrameProps {
  title?: string;
  children: React.ReactNode;
}

export function DeviceScreenFrame({ title, children }: DeviceScreenFrameProps) {
  return (
    <div className="relative">
      {/* Device frame */}
      <div
        className="rounded-lg p-4 shadow-inner"
        style={{
          backgroundColor: "#1A1A1A",
          minWidth: "260px",
          minHeight: "160px",
          boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2)",
        }}
      >
        {/* Title bar (optional) */}
        {title && (
          <div className="mb-3 pb-2 border-b border-gray-700">
            <div className="text-xs text-gray-400 font-medium">{title}</div>
          </div>
        )}

        {/* Screen content */}
        <div className="text-gray-200" style={{ color: "#E5E5E5" }}>
          {children}
        </div>
      </div>

      {/* Optional device label */}
      <div className="mt-2 text-center">
        <span className="text-xs text-gray-500">SafeCard</span>
      </div>
    </div>
  );
}

