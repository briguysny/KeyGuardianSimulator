import { ScenarioDefinition } from "@/core/models/scenario";
import { EngineAction } from "@/core/engine/actions";
import { DeviceKind } from "@/core/models/device";
import { DeviceId } from "@/core/models/types";

// Predefined device IDs for the scenario
const DEVICE_SAFECARD = "device_vault_safecard" as DeviceId;
const DEVICE_TOUCHUSB = "device_vault_touchusb" as DeviceId;
const DEVICE_STATELESSQR = "device_vault_statelessqr" as DeviceId;

export const multisigVault2of3: ScenarioDefinition = {
  id: "multisig_2of3_vault",
  title: "2-of-3 Multisig Vault",
  description:
    "Create a secure 2-of-3 multisig vault with three devices, fund it, and practice spending with multi-signature approval.",
  tags: ["multisig", "vault", "psbt", "signing"],
  initialStateOverride: {
    devices: {
      [DEVICE_SAFECARD]: {
        id: DEVICE_SAFECARD,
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
      [DEVICE_TOUCHUSB]: {
        id: DEVICE_TOUCHUSB,
        kind: DeviceKind.TouchUSB,
        label: "TouchUSB #1",
        supportsPassphrase: true,
        supportsShamir: true,
        stateless: false,
        connectionModes: ["USB"],
        destroyed: false,
        canSign: true,
        status: "blank" as const,
        display: { screen: "idle" },
      },
      [DEVICE_STATELESSQR]: {
        id: DEVICE_STATELESSQR,
        kind: DeviceKind.StatelessQR,
        label: "StatelessQR #1",
        supportsPassphrase: false,
        supportsShamir: false,
        stateless: true,
        connectionModes: ["QR"],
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
      title: "Welcome to Multisig Vault Setup",
      description:
        "In this scenario, you'll create a 2-of-3 multisig vault using three different hardware devices. This provides enhanced security: any 2 of the 3 devices must approve transactions.",
      choices: [
        {
          id: "begin",
          label: "Begin Setup",
          actions: [],
          nextStepId: "setup_devices",
        },
      ],
    },
    {
      id: "setup_devices",
      title: "Create Devices",
      description:
        "First, we'll generate seeds for each of the three devices. Each device will have its own unique seed phrase that you should back up separately.",
      choices: [
        {
          id: "generate_seeds",
          label: "Generate device seeds",
          actions: [
            {
              type: "DEVICE_GENERATE_SEED",
              deviceId: DEVICE_SAFECARD,
              backupScheme: { type: "mnemonic" },
            },
            {
              type: "DEVICE_GENERATE_SEED",
              deviceId: DEVICE_TOUCHUSB,
              backupScheme: { type: "mnemonic" },
            },
            {
              type: "DEVICE_GENERATE_SEED",
              deviceId: DEVICE_STATELESSQR,
              backupScheme: { type: "mnemonic" },
            },
          ],
          nextStepId: "create_vault",
        },
      ],
    },
    {
      id: "create_vault",
      title: "Create Vault Wallet",
      description:
        "Now we'll create the multisig wallet policy. This vault requires 2 signatures out of 3 devices to spend funds. Each device is now exporting its multisig xpub. Look at the device screens to see the confirmation.",
      choices: [
        {
          id: "create_wallet",
          label: "Create Vault Wallet",
          actions: [
            {
              type: "CREATE_MULTISIG_WALLET",
              params: {
                name: "Family Vault (2-of-3)",
                m: 2,
                n: 3,
                deviceIds: [DEVICE_SAFECARD, DEVICE_TOUCHUSB, DEVICE_STATELESSQR],
              },
            },
          ],
          nextStepId: "fund_vault",
        },
      ],
    },
    {
      id: "fund_vault",
      title: "Fund Vault",
      description:
        "Let's fund the vault with 1.0 BTC. In a real scenario, you would send Bitcoin to the vault's receive address from an exchange or another wallet.",
      choices: [
        {
          id: "fund",
          label: "Fund Vault with 1 BTC",
          actions: [
            {
              type: "FUND_WALLET",
              walletId: "", // Will be resolved by finding the vault wallet
              amountSats: 100000000, // 1.0 BTC
            },
          ],
          nextStepId: "create_psbt",
        },
      ],
    },
    {
      id: "create_psbt",
      title: "Create PSBT",
      description:
        "We'll create a PSBT (Partially Signed Bitcoin Transaction) to send 0.20 BTC to an external recipient. The transaction will include change back to the vault.",
      choices: [
        {
          id: "create",
          label: "Create PSBT",
          actions: [
            {
              type: "CREATE_PSBT",
              intent: {
                fromWalletId: "", // Will be resolved by finding the vault wallet
                outputs: [
                  {
                    toExternalAddress: "bc1qrecipient1234567890abcdefghijklmnopqrstuvwxyz",
                    amountSats: 20000000, // 0.20 BTC
                    isChange: false,
                  },
                  {
                    toWalletId: "", // Will be resolved to vault wallet
                    amountSats: 79000000, // Change (0.79 BTC)
                    isChange: true,
                  },
                ],
                feeSats: 1000000, // 0.01 BTC fee
              },
            },
          ],
          nextStepId: "sign_and_finalize",
        },
      ],
    },
    {
      id: "sign_and_finalize",
      title: "Sign & Finalize",
      description:
        "Now you need to collect 2 signatures from any of the 3 devices. Use the transaction panel to sign with your devices. Once you have 2 signatures, you can finalize the transaction.",
      choices: [
        {
          id: "check_status",
          label: "Refresh Status",
          actions: [],
          nextStepId: "sign_and_finalize", // Stay on this step until finalized
        },
      ],
    },
    {
      id: "success",
      title: "Success!",
      description:
        "Congratulations! You've successfully created a 2-of-3 multisig vault, funded it, created a PSBT, collected 2 signatures, and finalized the transaction. The vault wallet now shows 0.79 BTC (the change from your transaction).",
      completionCheck: {
        kind: "FUNDS_IN_WALLET",
        params: {
          walletId: "", // Will be resolved - checks if vault has funds
        },
      },
    },
  ],
  entryStepId: "start",
};

