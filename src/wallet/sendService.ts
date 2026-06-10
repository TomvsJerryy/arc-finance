import type { SendParams } from "@circle-fin/app-kit";
import { getKit, createBrowserAdapter, ARC_CHAIN_NAME } from "./arcAdapter";

export interface FeeEstimate {
  gasFeeUsdc: string;
  totalFeeUsdc: string;
  canAfford: boolean;
}

export interface SendResult {
  txHash: string;
  explorerUrl: string;
  amount: string;
  recipient: string;
  feeUsdc: string;
}

export type SendStatus = "idle" | "estimating" | "ready" | "sending" | "success" | "error";

export async function estimateSend(
  recipientAddress: string,
  amount: string,
  currentBalanceUsdc: string
): Promise<FeeEstimate> {
  const kit = getKit();
  const adapter = await createBrowserAdapter();

  const params: SendParams = {
    from: { adapter, chain: ARC_CHAIN_NAME },
    to: recipientAddress,
    amount,
    token: "USDC",
  };

  const estimate = await kit.estimateSend(params);

  // App Kit tra ve `fee` (so it), khong phai `fees` (mang)
  const feeEntry = (estimate as any).fee ?? (estimate as any).fees?.[0];
  const totalFee = feeEntry ? parseFloat(feeEntry.amount ?? "0") : 0.001;

  const totalSpend = parseFloat(amount) + totalFee;
  const balance = parseFloat(currentBalanceUsdc);

  return {
    gasFeeUsdc: totalFee.toFixed(6),
    totalFeeUsdc: totalFee.toFixed(6),
    canAfford: balance >= totalSpend,
  };
}

export async function sendUsdc(
  recipientAddress: string,
  amount: string
): Promise<SendResult> {
  const kit = getKit();
  const adapter = await createBrowserAdapter();

  const params: SendParams = {
    from: { adapter, chain: ARC_CHAIN_NAME },
    to: recipientAddress,
    amount,
    token: "USDC",
  };

  const result = await kit.send(params);

  if (result.state !== "success") {
    throw new Error("Giao dich that bai: " + result.state);
  }

  return {
    txHash: (result.txHash as string) ?? "",
    explorerUrl: (result.explorerUrl as string) ?? "",
    amount,
    recipient: recipientAddress,
    feeUsdc: "~0.010000",
  };
}
