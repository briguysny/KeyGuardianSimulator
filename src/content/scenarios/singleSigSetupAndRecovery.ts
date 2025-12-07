import { ScenarioDefinition } from "@/core/models/scenario";
import { EngineAction } from "@/core/engine/actions";

import { DeviceKind } from "@/core/models/device";
import { DeviceId } from "@/core/models/types";

export const singleSigSetupAndRecovery: ScenarioDefinition = {
  id: "single_sig_setup_and_recovery",
  title: "Single-Sig Setup and Recovery",
  description:
    "Learn to set up a single-signature hardware wallet, create backups, and recover from device loss.",
  tags: ["single-sig", "recovery", "backup"],
  initialStateOverride: {
    devices: {
      "device_safecard_1": {
        id: "device_safecard_1" as DeviceId,
        kind: DeviceKind.SafeCard,
        label: "SafeCard #1",
        supportsPassphrase: true,
        supportsShamir: false,
        stateless: false,
        connectionModes: ["SD"],
        destroyed: false,
        canSign: true,
        status: "blank" as const,
        display: { screen: "idle" },
      },
      // Pre-create the recovery device (will be used in recovery step)
      "device_safecard_2": {
        id: "device_safecard_2" as DeviceId,
        kind: DeviceKind.SafeCard,
        label: "SafeCard #2",
        supportsPassphrase: true,
        supportsShamir: false,
        stateless: false,
        connectionModes: ["SD"],
        destroyed: false,
        canSign: true,
        status: "blank" as const,
        display: { screen: "idle" },
      },
    },
  },
  steps: [
    {
      id: "start",
      title: "Welcome",
      description:
        "In this scenario, you'll set up a SafeCard hardware wallet, create a backup, fund it, and then practice recovery after device loss.",
      choices: [
        {
          id: "begin",
          label: "Begin Setup",
          actions: [],
          nextStepId: "setup_device",
        },
      ],
    },
    {
      id: "setup_device",
      title: "Set Up Device",
      description:
        "First, let's create a SafeCard device. The device will generate a new seed phrase that you'll need to back up.",
      autoActions: [
        {
          type: "DEVICE_GENERATE_SEED",
          deviceId: "device_safecard_1", // Will be created in initial state
          backupScheme: { type: "mnemonic" },
        },
      ],
      choices: [
        {
          id: "continue",
          label: "Continue",
          actions: [],
          nextStepId: "backup_seed",
        },
      ],
    },
    {
      id: "backup_seed",
      title: "Back Up Your Seed",
      description:
        "Your device has generated a seed phrase. Look at the SafeCard screen on the right — in real life, it would show you each word one at a time. In this simulation we mark it as backed up.",
      choices: [
        {
          id: "backup_created",
          label: "I've backed up my seed",
          actions: [
            {
              type: "CREATE_BACKUP",
              deviceId: "device_safecard_1",
              method: "Paper",
              label: "Paper card in fireproof bag",
            },
          ],
          nextStepId: "create_wallet",
        },
      ],
    },
    {
      id: "create_wallet",
      title: "Create Wallet",
      description:
        "Now let's create a wallet from your device. This will allow you to receive and send Bitcoin.",
      autoActions: [
        {
          type: "CREATE_WALLET_FROM_DEVICE",
          deviceId: "device_safecard_1",
          walletName: "My First Wallet",
        },
      ],
      choices: [
        {
          id: "continue",
          label: "Continue",
          actions: [],
          nextStepId: "fund_wallet",
        },
      ],
    },
    {
      id: "fund_wallet",
      title: "Fund Your Wallet",
      description:
        "Let's simulate receiving some Bitcoin to your wallet. In reality, you would send Bitcoin from an exchange or another wallet to your receive address.",
      autoActions: [
        {
          type: "FUND_WALLET",
          walletId: "", // Will be resolved from created wallet
          amountSats: 100000000, // 1 BTC
        },
      ],
      choices: [
        {
          id: "continue",
          label: "Continue",
          actions: [],
          nextStepId: "incident",
        },
      ],
    },
    {
      id: "incident",
      title: "Device Lost!",
      description:
        "Oh no! Your SafeCard device has been lost or destroyed. Don't panic - this is why we created backups. Let's recover your wallet.",
      autoActions: [
        {
          type: "DESTROY_DEVICE",
          deviceId: "device_safecard_1",
        },
      ],
      choices: [
        {
          id: "start_recovery",
          label: "Start Recovery",
          actions: [],
          nextStepId: "recovery",
        },
      ],
    },
    {
      id: "recovery",
      title: "Recover Wallet",
      description:
        "You need to restore your wallet using your backup. First, we'll create a new SafeCard device, then restore the seed phrase from your backup.",
      autoActions: [
        {
          type: "DESTROY_DEVICE",
          deviceId: "device_safecard_1", // Ensure original is destroyed
        },
      ],
      choices: [
        {
          id: "restore",
          label: "Restore from Backup",
          actions: [
            {
              type: "RESTORE_WALLET_FROM_BACKUP",
              params: {
                // seedId will be resolved by finding seed from destroyed device
                targetDeviceId: "device_safecard_2",
                walletName: "Recovered Wallet",
              },
            },
          ],
          nextStepId: "verify_recovery",
        },
      ],
    },
    {
      id: "verify_recovery",
      title: "Verify Recovery",
      description:
        "Check that your recovered wallet has the same funds as before. If successful, you've completed the recovery!",
      completionCheck: {
        kind: "FUNDS_IN_WALLET",
        params: {
          walletId: "", // Will be resolved
        },
      },
    },
  ],
  entryStepId: "start",
};

