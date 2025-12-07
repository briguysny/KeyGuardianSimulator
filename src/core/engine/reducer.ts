import { SimulationState, SimulationLogEntry } from "./state";
import { EngineAction } from "./actions";
import { Seed, BackupScheme, SeedStatus } from "../models/seed";
import { HardwareDevice, DeviceKind, DeviceStatus, DeviceDisplayState } from "../models/device";
import {
  Wallet,
  WalletPolicy,
  WalletType,
  Utxo,
  TransactionOutput,
  CosignerRef,
} from "../models/wallet";
import { Psbt, SignatureRecord } from "../models/psbt";
import { ScenarioRuntime } from "../models/scenario";
import {
  SeedId,
  DeviceId,
  WalletId,
  PsbtId,
  CosignerId,
  BackupId,
} from "../models/types";
import { ScenarioDefinition } from "../models/scenario";
import { Backup } from "../models/backup";
import { generateReceiveAddress } from "./addressGenerator";

// Helper to generate fake but stable fingerprints
function generateFingerprint(seed: string): string {
  // Simple hash-like function for deterministic fingerprints
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `fp${Math.abs(hash).toString(16).padStart(8, "0")}`;
}

// Helper to generate fake xpub stubs
function generateXpubStub(deviceId: DeviceId, fingerprint: string): string {
  return `xpub${fingerprint.slice(0, 8)}${deviceId.slice(0, 8)}`;
}

// Helper to add log entry
function addLog(
  state: SimulationState,
  kind: SimulationLogEntry["kind"],
  message: string,
  context?: any
): SimulationState {
  return {
    ...state,
    logs: [
      ...state.logs,
      {
        timestamp: Date.now(),
        kind,
        message,
        context,
      },
    ],
  };
}

// Helper functions for maintaining invariants

function linkSeedToDevice(
  state: SimulationState,
  seedId: SeedId,
  deviceId: DeviceId
): SimulationState {
  const seed = state.seeds[seedId];
  const device = state.devices[deviceId];
  
  if (!seed || !device) return state;
  
  // Update seed to include device
  const updatedSeed: Seed = {
    ...seed,
    deviceIds: seed.deviceIds.includes(deviceId)
      ? seed.deviceIds
      : [...seed.deviceIds, deviceId],
  };
  
  // Update device to reference seed
  const updatedDevice: HardwareDevice = {
    ...device,
    seedId,
  };
  
  return {
    ...state,
    seeds: { ...state.seeds, [seedId]: updatedSeed },
    devices: { ...state.devices, [deviceId]: updatedDevice },
  };
}

function linkSeedToWallet(
  state: SimulationState,
  seedId: SeedId,
  walletId: WalletId
): SimulationState {
  const seed = state.seeds[seedId];
  const wallet = state.wallets[walletId];
  
  if (!seed || !wallet) return state;
  
  // Update seed to include wallet
  const updatedSeed: Seed = {
    ...seed,
    walletIds: seed.walletIds.includes(walletId)
      ? seed.walletIds
      : [...seed.walletIds, walletId],
  };
  
  // Update wallet to reference seed
  const updatedWallet: Wallet = {
    ...wallet,
    seedId,
  };
  
  return {
    ...state,
    seeds: { ...state.seeds, [seedId]: updatedSeed },
    wallets: { ...state.wallets, [walletId]: updatedWallet },
  };
}

function linkBackupToSeed(
  state: SimulationState,
  backupId: BackupId,
  seedId: SeedId
): SimulationState {
  const seed = state.seeds[seedId];
  const backup = state.backups[backupId];
  
  if (!seed || !backup) return state;
  
  // Update seed to include backup
  const updatedSeed: Seed = {
    ...seed,
    backupIds: seed.backupIds.includes(backupId)
      ? seed.backupIds
      : [...seed.backupIds, backupId],
  };
  
  return {
    ...state,
    seeds: { ...state.seeds, [seedId]: updatedSeed },
  };
}

function getSeedForDevice(
  state: SimulationState,
  deviceId: DeviceId
): Seed | undefined {
  const device = state.devices[deviceId];
  if (!device || !device.seedId) return undefined;
  return state.seeds[device.seedId];
}

function getPrimaryWalletForSeed(
  state: SimulationState,
  seedId: SeedId
): Wallet | undefined {
  const seed = state.seeds[seedId];
  if (!seed || seed.walletIds.length === 0) return undefined;
  // Return the first wallet (for single-sig, there should be one)
  return state.wallets[seed.walletIds[0]];
}

function getBackupsForSeed(
  state: SimulationState,
  seedId: SeedId
): Backup[] {
  const seed = state.seeds[seedId];
  if (!seed) return [];
  return seed.backupIds
    .map((id) => state.backups[id])
    .filter((b): b is Backup => b !== undefined);
}

function getBestBackupForDevice(
  state: SimulationState,
  deviceId: DeviceId
): Backup | undefined {
  const seed = getSeedForDevice(state, deviceId);
  if (!seed) return undefined;
  const backups = getBackupsForSeed(state, seed.id);
  if (backups.length === 0) return undefined;
  // Return most recent backup
  return backups.sort((a, b) => b.createdAt - a.createdAt)[0];
}

function hasAnyBackupForSeed(
  state: SimulationState,
  seedId: SeedId
): boolean {
  return getBackupsForSeed(state, seedId).length > 0;
}

export function reduceSimulationState(
  state: SimulationState,
  action: EngineAction
): SimulationState {
  switch (action.type) {
    case "INIT_SCENARIO": {
      const scenarioId = action.scenarioId;
      const runtime: ScenarioRuntime = {
        scenarioId,
        currentStepId: "", // Will be set from scenario definition
        completed: false,
        startedAt: Date.now(),
      };
      return addLog(
        {
          ...state,
          scenarios: { ...state.scenarios, [scenarioId]: runtime },
          currentScenarioId: scenarioId,
        },
        "INFO",
        `Scenario ${scenarioId} initialized`
      );
    }

    case "DEVICE_GENERATE_SEED": {
      const device = state.devices[action.deviceId];
      if (!device) {
        return addLog(state, "ERROR", `Device ${action.deviceId} not found`);
      }

      const seedId = crypto.randomUUID() as SeedId;
      const seedString = `${action.deviceId}-${Date.now()}`;
      const fingerprint = generateFingerprint(seedString);

      let backupScheme: BackupScheme;
      if (action.backupScheme.type === "mnemonic") {
        backupScheme = { type: "mnemonic" };
      } else {
        // Create Shamir shares
        const shares = Array.from({ length: action.backupScheme.totalShares }, (_, i) => ({
          id: crypto.randomUUID(),
          location: "", // Will be assigned later
          label: `Share ${i + 1}`,
          destroyed: false,
        }));
        backupScheme = {
          type: "shamir",
          threshold: action.backupScheme.threshold,
          totalShares: action.backupScheme.totalShares,
          shares,
        };
      }

      const seed: Seed = {
        id: seedId,
        label: `Seed for ${device.label}`,
        hasPassphrase: false,
        backupScheme,
        fingerprint,
        createdAt: Date.now(),
        // Initialize lifecycle tracking
        deviceIds: [action.deviceId],
        walletIds: [],
        backupIds: [],
        status: "active",
      };

      // Create seed and device with proper linkage
      const updatedDevice: HardwareDevice = {
        ...device,
        seedId,
        status: "initialized" as DeviceStatus,
        display: {
          screen: "show-seed",
          seedId,
          wordsPreview: ["word1", "word2", "word3", "...", "word12"], // Placeholder words
        },
      };

      let newState = {
        ...state,
        seeds: { ...state.seeds, [seedId]: seed },
        devices: {
          ...state.devices,
          [action.deviceId]: updatedDevice,
        },
      };

      // Use helper to ensure bidirectional linkage (updates seed.deviceIds)
      newState = linkSeedToDevice(newState, seedId, action.deviceId);

      return addLog(
        newState,
        "INFO",
        `Generated seed for device ${device.label}`,
        { seedId, fingerprint }
      );
    }

    case "CREATE_WALLET_FROM_DEVICE": {
      const device = state.devices[action.deviceId];
      if (!device || !device.seedId) {
        return addLog(
          state,
          "ERROR",
          `Device ${action.deviceId} not found or has no seed`
        );
      }

      const seed = state.seeds[device.seedId];
      if (!seed) {
        return addLog(state, "ERROR", `Seed ${device.seedId} not found`);
      }

      const walletId = crypto.randomUUID() as WalletId;
      const policy: WalletPolicy = {
        walletId,
        type: WalletType.SingleSig,
        name: action.walletName,
        cosigners: [],
        descriptorStub: `wpkh(${seed.fingerprint})`,
      };

      const wallet: Wallet = {
        id: walletId,
        policy,
        primaryDeviceId: action.deviceId,
        utxos: [],
        balanceSats: 0,
        seedId: device.seedId, // Link wallet to seed
      };

      // Create temporary wallet object for address generation
      const tempWallet: Wallet = {
        id: walletId,
        policy,
        primaryDeviceId: action.deviceId,
        utxos: [],
        balanceSats: 0,
        seedId: device.seedId,
      };
      // Generate a receive address for display
      const receiveAddress = generateReceiveAddress(tempWallet, 0);

      // Update device display to show receive address
      const updatedDevice: HardwareDevice = {
        ...device,
        display: {
          screen: "confirm-receive-address",
          address: receiveAddress,
        },
      };

      // Link seed to wallet
      let newState = {
        ...state,
        wallets: { ...state.wallets, [walletId]: wallet },
        devices: {
          ...state.devices,
          [action.deviceId]: updatedDevice,
        },
      };

      if (device.seedId) {
        newState = linkSeedToWallet(newState, device.seedId, walletId);
      }

      return addLog(
        newState,
        "INFO",
        `Created single-sig wallet: ${action.walletName}`,
        { walletId, seedId: device.seedId }
      );
    }

    case "CREATE_MULTISIG_WALLET": {
      const { params } = action;
      
      // Check if a wallet with the same name already exists
      const existingWallet = Object.values(state.wallets).find(
        (w) =>
          w.policy.type === WalletType.MultiSig &&
          w.policy.name === params.name &&
          w.policy.m === params.m &&
          w.policy.n === params.n
      );
      
      if (existingWallet) {
        return addLog(
          state,
          "INFO",
          `Wallet "${params.name}" already exists, reusing existing wallet`,
          { walletId: existingWallet.id }
        );
      }

      const walletId = crypto.randomUUID() as WalletId;

      // Collect cosigners from devices
      const cosigners: CosignerRef[] = [];
      for (const deviceId of params.deviceIds) {
        const device = state.devices[deviceId];
        if (!device) continue;

        let fingerprint: string;
        if (device.seedId) {
          const seed = state.seeds[device.seedId];
          fingerprint = seed?.fingerprint || generateFingerprint(deviceId);
        } else {
          fingerprint = generateFingerprint(deviceId);
        }

        const cosignerId = crypto.randomUUID() as CosignerId;
        cosigners.push({
          id: cosignerId,
          deviceId,
          xpubStub: generateXpubStub(deviceId, fingerprint),
          fingerprint,
        });
      }

      const policy: WalletPolicy = {
        walletId,
        type: WalletType.MultiSig,
        name: params.name,
        m: params.m,
        n: params.n,
        cosigners,
        descriptorStub: `wsh(sortedmulti(${params.m},${cosigners
          .map((c) => c.xpubStub)
          .join(",")}))`,
      };

      // Double-check that this walletId doesn't already exist (safeguard)
      if (state.wallets[walletId]) {
        return addLog(
          state,
          "WARN",
          `Wallet with ID ${walletId} already exists, skipping creation`,
          { walletId, existingWallet: state.wallets[walletId] }
        );
      }

      const wallet: Wallet = {
        id: walletId,
        policy,
        utxos: [],
        balanceSats: 0,
      };

      // Update device displays to show xpub confirmation for each participating device
      const updatedDevices = { ...state.devices };
      for (const deviceId of params.deviceIds) {
        const device = updatedDevices[deviceId];
        if (device && !device.destroyed) {
          updatedDevices[deviceId] = {
            ...device,
            display: {
              screen: "confirm-xpub",
              walletName: params.name,
              path: "m/48'/0'/0'/2'",
            },
          };
        }
      }

      return addLog(
        {
          ...state,
          wallets: { ...state.wallets, [walletId]: wallet },
          devices: updatedDevices,
        },
        "INFO",
        `Created ${params.m}-of-${params.n} multisig wallet: ${params.name}`,
        { walletId }
      );
    }

    case "FUND_WALLET": {
      // Resolve empty walletId by finding the most recent multisig vault wallet
      // Prefer funded wallets if multiple exist
      let walletId = action.walletId;
      if (!walletId || walletId === "") {
        const vaultWallets = Object.values(state.wallets).filter(
          (w) =>
            w.policy.type === WalletType.MultiSig &&
            w.policy.name.includes("Vault")
        );
        if (vaultWallets.length > 0) {
          // Prefer a funded vault if one exists
          const funded = vaultWallets.find((w) => w.utxos.length > 0 || w.balanceSats > 0);
          walletId = funded ? funded.id : vaultWallets[vaultWallets.length - 1].id;
        } else {
          return addLog(state, "ERROR", "No vault wallet found to fund");
        }
      }

      const wallet = state.wallets[walletId];
      if (!wallet) {
        return addLog(state, "ERROR", `Wallet ${walletId} not found`);
      }

      const utxoId = crypto.randomUUID();
      const newUtxo: Utxo = {
        id: utxoId,
        walletId: walletId, // Use resolved walletId
        amountSats: action.amountSats,
        spent: false,
      };

      return addLog(
        {
          ...state,
          wallets: {
            ...state.wallets,
            [walletId]: { // Use resolved walletId
              ...wallet,
              utxos: [...wallet.utxos, newUtxo],
              balanceSats: wallet.balanceSats + action.amountSats,
            },
          },
        },
        "INFO",
        `Funded wallet with ${action.amountSats} sats`,
        { walletId }
      );
    }

    case "CREATE_PSBT": {
      // Resolve empty walletId by finding the most recent multisig vault wallet
      // Prefer funded wallets with available UTXOs
      let walletId = action.intent.fromWalletId;
      if (!walletId || walletId === "") {
        const vaultWallets = Object.values(state.wallets).filter(
          (w) =>
            w.policy.type === WalletType.MultiSig &&
            w.policy.name.includes("Vault")
        );
        if (vaultWallets.length > 0) {
          // Prefer a funded vault with available UTXOs
          const fundedWithUtxos = vaultWallets.find(
            (w) => w.utxos.filter((u) => !u.spent).length > 0
          );
          if (fundedWithUtxos) {
            walletId = fundedWithUtxos.id;
          } else {
            // Fall back to most recent vault
            walletId = vaultWallets[vaultWallets.length - 1].id;
          }
        } else {
          return addLog(state, "ERROR", "No vault wallet found for PSBT");
        }
      }

      const wallet = state.wallets[walletId];
      if (!wallet) {
        return addLog(state, "ERROR", `Wallet ${walletId} not found`);
      }

      // Update intent with resolved walletId
      const resolvedIntent = {
        ...action.intent,
        fromWalletId: walletId,
        outputs: action.intent.outputs.map((o) => ({
          ...o,
          toWalletId: o.toWalletId === "" ? walletId : o.toWalletId,
        })),
      };

      // Select UTXOs to spend (simple: use all available)
      const availableUtxos = wallet.utxos.filter((u) => !u.spent);
      if (availableUtxos.length === 0) {
        // Set error display on signing devices
        const updatedDevices = { ...state.devices };
        if (wallet.policy.type === WalletType.SingleSig && wallet.primaryDeviceId) {
          const device = updatedDevices[wallet.primaryDeviceId];
          if (device) {
            updatedDevices[wallet.primaryDeviceId] = {
              ...device,
              display: {
                screen: "error",
                message: "Unable to sign: no UTXOs.",
              },
            };
          }
        }
        return addLog(
          {
            ...state,
            devices: updatedDevices,
          },
          "ERROR",
          "No available UTXOs to spend"
        );
      }

      const totalInput = availableUtxos.reduce((sum, u) => sum + u.amountSats, 0);
      const totalOutput = resolvedIntent.outputs.reduce(
        (sum, o) => sum + o.amountSats,
        0
      );
      const totalNeeded = totalOutput + resolvedIntent.feeSats;

      if (totalInput < totalNeeded) {
        return addLog(
          state,
          "ERROR",
          "Insufficient funds for transaction"
        );
      }

      const psbtId = crypto.randomUUID() as PsbtId;
      const requiredSignatures =
        wallet.policy.type === WalletType.SingleSig ? 1 : wallet.policy.m || 2;

      const psbt: Psbt = {
        id: psbtId,
        fromWalletId: walletId,
        inputs: availableUtxos,
        outputs: resolvedIntent.outputs,
        requiredSignatures,
        collectedSignatures: [],
        finalized: false,
        status: "Draft",
        description: `Spend ${totalOutput} sats`,
      };

      // Find main recipient and change addresses
      const mainOutput = resolvedIntent.outputs.find((o) => !o.isChange);
      const changeOutput = resolvedIntent.outputs.find((o) => o.isChange);
      const toAddress = mainOutput?.toExternalAddress || "bc1q...";
      const amountBtc = ((mainOutput?.amountSats || 0) / 1e8).toFixed(8);
      const feeBtc = (resolvedIntent.feeSats / 1e8).toFixed(8);
      const changeAddress = changeOutput
        ? generateReceiveAddress(wallet, 1)
        : undefined;

      // Update device displays for all signing devices
      const updatedDevices = { ...state.devices };
      if (wallet.policy.type === WalletType.SingleSig && wallet.primaryDeviceId) {
        const device = updatedDevices[wallet.primaryDeviceId];
        if (device && !device.destroyed) {
          updatedDevices[wallet.primaryDeviceId] = {
            ...device,
            display: {
              screen: "confirm-psbt",
              summary: {
                toAddress,
                amountBtc,
                feeBtc,
                changeAddress,
              },
            },
          };
        }
      } else if (wallet.policy.type === WalletType.MultiSig) {
        // Update all cosigner devices
        for (const cosigner of wallet.policy.cosigners) {
          if (cosigner.deviceId) {
            const device = updatedDevices[cosigner.deviceId];
            if (device && !device.destroyed) {
              updatedDevices[cosigner.deviceId] = {
                ...device,
                display: {
                  screen: "confirm-psbt",
                  summary: {
                    toAddress,
                    amountBtc,
                    feeBtc,
                    changeAddress,
                  },
                },
              };
            }
          }
        }
      }

      return addLog(
        {
          ...state,
          psbts: { ...state.psbts, [psbtId]: psbt },
          devices: updatedDevices,
        },
        "INFO",
        `Created PSBT for ${wallet.policy.name}`,
        { psbtId }
      );
    }

    case "DEVICE_SIGN_PSBT": {
      const psbt = state.psbts[action.psbtId];
      if (!psbt) {
        return addLog(state, "ERROR", `PSBT ${action.psbtId} not found`);
      }

      const device = state.devices[action.deviceId];
      if (!device || device.destroyed || !device.canSign) {
        return addLog(
          state,
          "ERROR",
          `Device ${action.deviceId} cannot sign`
        );
      }

      const wallet = state.wallets[psbt.fromWalletId];
      if (!wallet) {
        return addLog(state, "ERROR", `Wallet ${psbt.fromWalletId} not found`);
      }

      // Find if this device is a valid cosigner
      let cosignerId: CosignerId | undefined;
      if (wallet.policy.type === WalletType.SingleSig) {
        if (wallet.primaryDeviceId === action.deviceId) {
          cosignerId = wallet.policy.cosigners[0]?.id || crypto.randomUUID() as CosignerId;
        }
      } else {
        const cosigner = wallet.policy.cosigners.find(
          (c) => c.deviceId === action.deviceId
        );
        cosignerId = cosigner?.id;
      }

      if (!cosignerId) {
        return addLog(
          state,
          "ERROR",
          `Device ${action.deviceId} is not a valid cosigner for this wallet`
        );
      }

      // Check if already signed by this cosigner
      const alreadySigned = psbt.collectedSignatures.some(
        (s) => s.cosignerId === cosignerId
      );
      if (alreadySigned) {
        return addLog(
          state,
          "WARN",
          `PSBT already signed by device ${action.deviceId}`
        );
      }

      const signature: SignatureRecord = {
        cosignerId,
        deviceId: action.deviceId,
        timestamp: Date.now(),
      };

      const newSignatures = [...psbt.collectedSignatures, signature];
      const status =
        newSignatures.length >= psbt.requiredSignatures
          ? "FullySigned"
          : "PartiallySigned";

      // Update device display to show signed state
      const updatedDevice: HardwareDevice = {
        ...device,
        display: {
          screen: "signed",
          message: "Transaction signed.",
        },
      };

      return addLog(
        {
          ...state,
          psbts: {
            ...state.psbts,
            [action.psbtId]: {
              ...psbt,
              collectedSignatures: newSignatures,
              status,
            },
          },
          devices: {
            ...state.devices,
            [action.deviceId]: updatedDevice,
          },
        },
        "INFO",
        `Device ${device.label} signed PSBT`,
        { psbtId: action.psbtId, signatures: newSignatures.length, required: psbt.requiredSignatures }
      );
    }

    case "FINALIZE_PSBT": {
      // Resolve empty psbtId by finding the most recent unfinalized PSBT for vault wallet
      let psbtId = action.psbtId;
      if (!psbtId || psbtId === "") {
        const vaultWallets = Object.values(state.wallets).filter(
          (w) =>
            w.policy.type === WalletType.MultiSig &&
            w.policy.name.includes("Vault")
        );
        if (vaultWallets.length > 0) {
          const vaultWalletId = vaultWallets[vaultWallets.length - 1].id;
          const vaultPsbts = Object.values(state.psbts).filter(
            (p) => p.fromWalletId === vaultWalletId && !p.finalized
          );
          if (vaultPsbts.length > 0) {
            psbtId = vaultPsbts[vaultPsbts.length - 1].id;
          } else {
            return addLog(state, "ERROR", "No PSBT found to finalize");
          }
        } else {
          return addLog(state, "ERROR", "No vault wallet found");
        }
      }

      const psbt = state.psbts[psbtId];
      if (!psbt) {
        return addLog(state, "ERROR", `PSBT ${psbtId} not found`);
      }

      if (psbt.finalized) {
        return addLog(state, "WARN", "PSBT already finalized");
      }

      if (psbt.collectedSignatures.length < psbt.requiredSignatures) {
        return addLog(
          state,
          "ERROR",
          `Insufficient signatures: ${psbt.collectedSignatures.length}/${psbt.requiredSignatures}`
        );
      }

      const wallet = state.wallets[psbt.fromWalletId];
      if (!wallet) {
        return addLog(state, "ERROR", `Wallet ${psbt.fromWalletId} not found`);
      }

      // Mark inputs as spent
      const updatedUtxos = wallet.utxos.map((utxo) =>
        psbt.inputs.some((input) => input.id === utxo.id)
          ? { ...utxo, spent: true }
          : utxo
      );

      // Calculate total input and output
      const totalInput = psbt.inputs.reduce((sum, u) => sum + u.amountSats, 0);
      const totalOutput = psbt.outputs.reduce((sum, o) => sum + o.amountSats, 0);
      const fee = totalInput - totalOutput;

      // Update wallet balance
      const newBalance = wallet.balanceSats - totalInput + totalOutput;

      // Process outputs (create new UTXOs for change outputs going back to this wallet)
      const changeOutputs = psbt.outputs.filter(
        (o) => o.isChange && o.toWalletId === psbt.fromWalletId
      );
      const newUtxos = [
        ...updatedUtxos,
        ...changeOutputs.map((o) => ({
          id: crypto.randomUUID(),
          walletId: psbt.fromWalletId,
          amountSats: o.amountSats,
          spent: false,
        })),
      ];

      // If outputs go to other wallets, update those too
      const updatedWallets = { ...state.wallets };
      for (const output of psbt.outputs) {
        if (output.toWalletId && output.toWalletId !== psbt.fromWalletId) {
          const targetWallet = updatedWallets[output.toWalletId];
          if (targetWallet) {
            updatedWallets[output.toWalletId] = {
              ...targetWallet,
              utxos: [
                ...targetWallet.utxos,
                {
                  id: crypto.randomUUID(),
                  walletId: output.toWalletId,
                  amountSats: output.amountSats,
                  spent: false,
                },
              ],
              balanceSats: targetWallet.balanceSats + output.amountSats,
            };
          }
        }
      }

      updatedWallets[psbt.fromWalletId] = {
        ...wallet,
        utxos: newUtxos,
        balanceSats: newBalance,
      };

      // Reset device displays to idle for all participating devices
      const updatedDevices = { ...state.devices };
      if (wallet.policy.type === WalletType.SingleSig && wallet.primaryDeviceId) {
        const device = updatedDevices[wallet.primaryDeviceId];
        if (device) {
          updatedDevices[wallet.primaryDeviceId] = {
            ...device,
            display: { screen: "idle" },
          };
        }
      } else if (wallet.policy.type === WalletType.MultiSig) {
        // Reset all cosigner devices
        for (const cosigner of wallet.policy.cosigners) {
          if (cosigner.deviceId) {
            const device = updatedDevices[cosigner.deviceId];
            if (device) {
              updatedDevices[cosigner.deviceId] = {
                ...device,
                display: { screen: "idle" },
              };
            }
          }
        }
      }

      return addLog(
        {
          ...state,
          wallets: updatedWallets,
          psbts: {
            ...state.psbts,
            [action.psbtId]: {
              ...psbt,
              finalized: true,
              status: "Broadcast",
            },
          },
          devices: updatedDevices,
        },
        "INFO",
        `PSBT finalized and broadcast`,
        { psbtId, fee }
      );
    }

    case "DESTROY_DEVICE": {
      const device = state.devices[action.deviceId];
      if (!device) {
        return addLog(state, "ERROR", `Device ${action.deviceId} not found`);
      }

      // Do NOT delete seed or wallet - they must remain for recovery
      return addLog(
        {
          ...state,
          devices: {
            ...state.devices,
            [action.deviceId]: {
              ...device,
              destroyed: true,
              canSign: false,
              status: "lost" as DeviceStatus,
            },
          },
        },
        "WARN",
        `Device ${device.label} destroyed`,
        { deviceId: action.deviceId }
      );
    }

    case "CREATE_BACKUP": {
      // Resolve seedId
      let seedId: SeedId | undefined = action.seedId;
      
      if (!seedId && action.deviceId) {
        const device = state.devices[action.deviceId];
        if (device && device.seedId) {
          seedId = device.seedId;
        }
      }
      
      if (!seedId) {
        return addLog(
          state,
          "ERROR",
          "Cannot create backup: no seed found (provide seedId or deviceId with seed)"
        );
      }
      
      const seed = state.seeds[seedId];
      if (!seed) {
        return addLog(state, "ERROR", `Seed ${seedId} not found`);
      }
      
      // Create backup entity
      const backupId = crypto.randomUUID() as BackupId;
      const locationId = crypto.randomUUID(); // Simple location ID for now
      
      const backup: Backup = {
        id: backupId,
        seedId,
        medium: action.method,
        locationId,
        createdAt: Date.now(),
        label: action.label,
        locationHint: action.locationHint,
      };
      
      // Link backup to seed
      let newState = {
        ...state,
        backups: { ...state.backups, [backupId]: backup },
      };
      
      newState = linkBackupToSeed(newState, backupId, seedId);
      
      // If this is the first backup for this seed, update device status
      if (action.deviceId && !hasAnyBackupForSeed(state, seedId)) {
        const device = newState.devices[action.deviceId];
        if (device && !device.destroyed) {
          newState = {
            ...newState,
            devices: {
              ...newState.devices,
              [action.deviceId]: {
                ...device,
                status: "backed_up" as DeviceStatus,
              },
            },
          };
        }
      }
      
      return addLog(
        newState,
        "INFO",
        `Created ${action.method} backup for seed`,
        { backupId, seedId, deviceId: action.deviceId }
      );
    }

    case "DESTROY_SHAMIR_SHARE": {
      // Find seed with this share and mark it as destroyed
      let updated = false;
      const updatedSeeds = { ...state.seeds };
      for (const seedId in state.seeds) {
        const seed = state.seeds[seedId];
        if (seed.backupScheme.type === "shamir") {
          const shareIndex = seed.backupScheme.shares.findIndex(
            (s) => s.id === action.shareId
          );
          if (shareIndex >= 0) {
            updatedSeeds[seedId] = {
              ...seed,
              backupScheme: {
                ...seed.backupScheme,
                shares: seed.backupScheme.shares.map((s) =>
                  s.id === action.shareId ? { ...s, destroyed: true } : s
                ),
              },
            };
            updated = true;
            break;
          }
        }
      }

      if (!updated) {
        return addLog(state, "ERROR", `Share ${action.shareId} not found`);
      }

      return addLog(
        {
          ...state,
          seeds: updatedSeeds,
        },
        "WARN",
        `Shamir share destroyed`,
        { shareId: action.shareId }
      );
    }

    case "RESTORE_WALLET_FROM_BACKUP": {
      const { params } = action;
      let seed: Seed | undefined;

      // Step 1: Resolve seed
      if (params.seedId) {
        seed = state.seeds[params.seedId];
      } else if (params.shareIds && params.shareIds.length > 0) {
        // Find seed by shares (Shamir recovery)
        for (const seedId in state.seeds) {
          const candidate = state.seeds[seedId];
          if (candidate.backupScheme.type === "shamir") {
            const availableShares = candidate.backupScheme.shares.filter(
              (s) => params.shareIds!.includes(s.id) && !s.destroyed
            );
            if (
              availableShares.length >= candidate.backupScheme.threshold
            ) {
              seed = candidate;
              break;
            }
          }
        }
      } else {
        // Try to find seed from destroyed devices (most common case)
        for (const deviceId in state.devices) {
          const device = state.devices[deviceId];
          if (device.destroyed && device.seedId) {
            seed = state.seeds[device.seedId];
            if (seed) break;
          }
        }
      }

      if (!seed) {
        return addLog(
          state,
          "ERROR",
          "Cannot restore: no seed associated with device/backup."
        );
      }

      // Step 2: Check backups
      const backups = getBackupsForSeed(state, seed.id);
      if (backups.length === 0) {
        return addLog(
          state,
          "ERROR",
          "Cannot restore: insufficient backup data. No backup for this seed."
        );
      }

      // Check Shamir threshold if applicable
      if (seed.backupScheme.type === "shamir") {
        const availableShares = seed.backupScheme.shares.filter((s) => !s.destroyed);
        if (availableShares.length < seed.backupScheme.threshold) {
          return addLog(
            state,
            "ERROR",
            `Insufficient Shamir shares: ${availableShares.length}/${seed.backupScheme.threshold}`
          );
        }
      }

      // Step 3: Determine/create target device
      let targetDeviceId = params.targetDeviceId;
      let newState = state;
      
      if (targetDeviceId) {
        // Use existing device
        let device = state.devices[targetDeviceId];
        if (device) {
          newState = {
            ...newState,
            devices: {
              ...newState.devices,
              [targetDeviceId]: {
                ...device,
                seedId: seed.id,
                status: "restored" as DeviceStatus,
                destroyed: false,
                canSign: true,
              },
            },
          };
        } else {
          // Create new device
          const newDevice: HardwareDevice = {
            id: targetDeviceId,
            kind: DeviceKind.SafeCard,
            label: `SafeCard #${targetDeviceId.slice(-1)}`,
            seedId: seed.id,
            supportsPassphrase: true,
            supportsShamir: false,
            stateless: false,
            connectionModes: ["SD"],
            destroyed: false,
            canSign: true,
            status: "restored" as DeviceStatus,
          };
          newState = {
            ...newState,
            devices: { ...newState.devices, [targetDeviceId]: newDevice },
          };
        }
        // Link seed to device
        newState = linkSeedToDevice(newState, seed.id, targetDeviceId);
      }

      // Step 4: Wallet linkage - find existing wallet for this seed
      const existingWallet = getPrimaryWalletForSeed(newState, seed.id);
      
      if (existingWallet) {
        // Update existing wallet to point to new device
        const updatedWallet: Wallet = {
          ...existingWallet,
          primaryDeviceId: targetDeviceId,
        };
        
        newState = {
          ...newState,
          wallets: { ...newState.wallets, [existingWallet.id]: updatedWallet },
        };
        
        return addLog(
          newState,
          "INFO",
          `Recovered device from backup; wallet balance: ${existingWallet.balanceSats} sats`,
          { walletId: existingWallet.id, seedId: seed.id, deviceId: targetDeviceId }
        );
      } else {
        // No existing wallet found - create a new one (shouldn't happen in normal flow)
        const walletId = crypto.randomUUID() as WalletId;
        const policy: WalletPolicy = {
          walletId,
          type: WalletType.SingleSig,
          name: params.walletName || "Restored Wallet",
          cosigners: [],
          descriptorStub: `wpkh(${seed.fingerprint})`,
        };

        const wallet: Wallet = {
          id: walletId,
          policy,
          primaryDeviceId: targetDeviceId,
          utxos: [],
          balanceSats: 0,
          seedId: seed.id,
        };

        newState = {
          ...newState,
          wallets: { ...newState.wallets, [walletId]: wallet },
        };
        
        newState = linkSeedToWallet(newState, seed.id, walletId);

        return addLog(
          newState,
          "WARN",
          `Recovery successful for seed, but no existing wallet found. Created new wallet.`,
          { walletId, seedId: seed.id, deviceId: targetDeviceId }
        );
      }
    }

    case "ADVANCE_SCENARIO_STEP": {
      const runtime = state.scenarios[action.scenarioId];
      if (!runtime) {
        return addLog(
          state,
          "ERROR",
          `Scenario ${action.scenarioId} not found`
        );
      }

      // This will be handled by scenario engine
      // For now, just log the advancement
      return addLog(
        state,
        "INFO",
        `Scenario step advanced`,
        { scenarioId: action.scenarioId, choice: action.userChoice }
      );
    }

    case "APPLY_INCIDENT": {
      // Placeholder for incident handling
      return addLog(
        state,
        "WARN",
        `Incident applied: ${action.incidentId}`,
        { scenarioId: action.scenarioId }
      );
    }

    default: {
      const _exhaustive: never = action;
      return state;
    }
  }
}

