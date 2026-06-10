import { useState, useEffect, useCallback, useRef } from "react";
import {
  connectWallet,
  addArcToWallet,
  getCurrentChainId,
  isArcChain,
  getUsdcBalance,
  watchWalletEvents,
} from "../wallet/arcWallet";
import type { WalletState } from "../wallet/arcWallet";

export function useArcWallet() {
  const [state, setState] = useState<WalletState>({ status: "disconnected" });
  const cleanupRef = useRef<(() => void) | null>(null);

  const loadConnectedState = useCallback(async (address: string) => {
    try {
      const chainId = await getCurrentChainId();
      if (!isArcChain(chainId)) {
        setState({ status: "wrong_network", address });
        return;
      }
      const balanceUsdc = await getUsdcBalance(address);
      setState({ status: "connected", address, balanceUsdc, chainId });
    } catch (err: any) {
      setState({ status: "error", message: err.message });
    }
  }, []);

  const connect = useCallback(async () => {
    setState({ status: "connecting" });
    try {
      const address = await connectWallet();
      await loadConnectedState(address);
    } catch (err: any) {
      setState({ status: "error", message: err.message });
    }
  }, [loadConnectedState]);

  const switchToArc = useCallback(async () => {
    try {
      await addArcToWallet();
      if (state.status === "wrong_network") {
        await loadConnectedState(state.address);
      }
    } catch (err: any) {
      setState({ status: "error", message: err.message });
    }
  }, [state, loadConnectedState]);

  const refresh = useCallback(async () => {
    if (state.status !== "connected") return;
    const balanceUsdc = await getUsdcBalance(state.address);
    setState((prev) =>
      prev.status === "connected" ? { ...prev, balanceUsdc } : prev
    );
  }, [state]);

  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth) return;
    eth.request({ method: "eth_accounts" }).then((accounts: string[]) => {
      if (accounts.length) loadConnectedState(accounts[0]);
    });
  }, [loadConnectedState]);

  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth) return;
    cleanupRef.current = watchWalletEvents({
      onAccountsChanged: (accounts) => {
        if (!accounts.length) setState({ status: "disconnected" });
        else loadConnectedState(accounts[0]);
      },
      onChainChanged: () => {
        if (state.status === "connected" || state.status === "wrong_network") {
          loadConnectedState(state.address);
        }
      },
      onDisconnect: () => setState({ status: "disconnected" }),
    });
    return () => cleanupRef.current?.();
  }, [state, loadConnectedState]);

  return { state, connect, switchToArc, refresh };
}