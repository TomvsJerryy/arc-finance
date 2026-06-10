import { ARC_CHAIN_ID, ARC_CHAIN_ID_HEX, ARC_TESTNET, USDC_ERC20_ADDRESS } from "./arcChain";

export type WalletState =
  | { status: "disconnected" }
  | { status: "connecting" }
  | { status: "wrong_network"; address: string }
  | { status: "connected"; address: string; balanceUsdc: string; chainId: number }
  | { status: "error"; message: string };

function getProvider(): any {
  if (typeof window === "undefined") throw new Error("Browser only");
  const eth = (window as any).ethereum;
  if (!eth) throw new Error("Khong tim thay vi.");
  return eth;
}

export async function addArcToWallet(): Promise<void> {
  const provider = getProvider();
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: ARC_CHAIN_ID_HEX }],
    });
  } catch (_err: any) {
    try {
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [ARC_TESTNET],
      });
    } catch (_addErr: any) {
      // Bo qua neu chain da ton tai
    }
  }
}

export async function connectWallet(): Promise<string> {
  const provider = getProvider();
  const accounts: string[] = await provider.request({
    method: "eth_requestAccounts",
  });
  if (!accounts.length) throw new Error("Da huy ket noi.");
  await addArcToWallet();
  return accounts[0];
}

export async function getCurrentChainId(): Promise<number> {
  const provider = getProvider();
  const hex: string = await provider.request({ method: "eth_chainId" });
  return parseInt(hex, 16);
}

export function isArcChain(chainId: number): boolean {
  return chainId === ARC_CHAIN_ID;
}

export async function getUsdcBalance(address: string): Promise<string> {
  const data = "0x70a08231" + address.slice(2).toLowerCase().padStart(64, "0");
  const provider = getProvider();
  const result: string = await provider.request({
    method: "eth_call",
    params: [{ to: USDC_ERC20_ADDRESS, data }, "latest"],
  });
  if (!result || result === "0x") return "0.000000";
  const raw = BigInt(result);
  const whole = raw / 1_000_000n;
  const frac = raw % 1_000_000n;
  return `${whole}.${frac.toString().padStart(6, "0")}`;
}

export function shortenAddress(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function watchWalletEvents(callbacks: {
  onAccountsChanged: (accounts: string[]) => void;
  onChainChanged: (chainId: string) => void;
  onDisconnect: () => void;
}): () => void {
  const provider = getProvider();
  provider.on("accountsChanged", callbacks.onAccountsChanged);
  provider.on("chainChanged", callbacks.onChainChanged);
  provider.on("disconnect", callbacks.onDisconnect);
  return () => {
    provider.removeListener("accountsChanged", callbacks.onAccountsChanged);
    provider.removeListener("chainChanged", callbacks.onChainChanged);
    provider.removeListener("disconnect", callbacks.onDisconnect);
  };
}