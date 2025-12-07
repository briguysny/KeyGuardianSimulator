"use client";

import { Card } from "../common/Card";
import { Stepper } from "../common/Stepper";
import { useState } from "react";

export function RecoveryStatus() {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
    "Locate Backups",
    "Verify Seeds",
    "Restore Device",
    "Verify Wallet",
    "Complete",
  ];

  return (
    <Card title="Recovery Progress">
      <Stepper steps={steps} currentStep={currentStep} />
      <div className="mt-4">
        <p className="text-gray-600">
          Follow the recovery steps to restore your wallet from backups.
        </p>
      </div>
    </Card>
  );
}

