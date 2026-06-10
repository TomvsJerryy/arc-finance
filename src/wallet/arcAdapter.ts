import { AppKit } from "@circle-fin/app-kit";
import { createEthersAdapterFromProvider } from "@circle-fin/adapter-ethers-v6";

let _kit: AppKit | null = null;

export function getKit(): AppKit {
  if (!_kit) _kit = new AppKit();
  return _kit;
}

export async function createBrowserAdapter() {
  const eth = (window as any).ethereum;
  if (!eth) throw new Error("Khong tim thay vi.");
  const adapter = await createEthersAdapterFromProvider({ provider: eth });
  return adapter;
}

export const ARC_CHAIN_NAME = "Arc_Testnet" as const;