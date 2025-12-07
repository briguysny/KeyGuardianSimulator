import { WalletId } from "../models/types";
import { Wallet } from "../models/wallet";

/**
 * Generate a fake but stable receive address for a wallet.
 * In a real implementation, this would use actual BIP32 derivation.
 */
export function generateReceiveAddress(
  wallet: Wallet,
  index: number = 0
): string {
  // Generate a stable address based on wallet fingerprint and index
  const base = `${wallet.policy.walletId}-${index}`;
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    const char = base.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  const hex = Math.abs(hash).toString(16).padStart(16, "0");
  return `bc1q${hex.slice(0, 38)}`; // Fake bech32 address
}

/**
 * Generate a change address for a wallet.
 */
export function generateChangeAddress(
  wallet: Wallet,
  index: number = 0
): string {
  return generateReceiveAddress(wallet, index + 1000000); // Offset for change
}

