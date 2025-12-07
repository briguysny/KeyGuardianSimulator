// Event types for simulation engine
export type EventType =
  | "SeedCreated"
  | "SeedBackedUp"
  | "DeviceInitialized"
  | "DeviceDamaged"
  | "WalletCreated"
  | "PsbtSigned"
  | "RecoveryStarted"
  | "RecoveryCompleted";

export interface SimulationEvent {
  id: string;
  type: EventType;
  timestamp: number;
  payload?: Record<string, any>;
}

