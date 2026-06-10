export const ARC_CHAIN_ID = 5042002;
export const ARC_CHAIN_ID_HEX = "0x4CEF92";

export const ARC_TESTNET = {
  chainId: ARC_CHAIN_ID_HEX,
  chainName: "Arc Testnet",
  nativeCurrency: {
    name: "USD Coin",
    symbol: "USDC",
    decimals: 18,
  },
  rpcUrls: ["https://rpc.testnet.arc.network"],
  blockExplorerUrls: ["https://testnet.arcscan.app"],
};

export const USDC_ERC20_ADDRESS = "0x3600000000000000000000000000000000000000";

export function weiToUsdc(wei: bigint): string {
  const OFFSET = 10n ** 12n;
  const usdc6 = wei / OFFSET;
  const whole = usdc6 / 1_000_000n;
  const frac = usdc6 % 1_000_000n;
  return `${whole}.${frac.toString().padStart(6, "0")}`;
}

export function usdcToWei(usdc: string): bigint {
  const [whole, frac = ""] = usdc.split(".");
  const fracPadded = frac.slice(0, 6).padEnd(6, "0");
  const usdc6 = BigInt(whole) * 1_000_000n + BigInt(fracPadded);
  return usdc6 * 10n ** 12n;
}