import { useState, useCallback } from "react";
import {
  estimateSend,
  sendUsdc,
  type FeeEstimate,
  type SendResult,
  type SendStatus,
} from "../wallet/sendService";

interface UseSendState {
  status: SendStatus;
  estimate: FeeEstimate | null;
  result: SendResult | null;
  error: string | null;
}

export function useSend() {
  const [state, setState] = useState<UseSendState>({
    status: "idle",
    estimate: null,
    result: null,
    error: null,
  });

  const getEstimate = useCallback(
    async (recipient: string, amount: string, balance: string) => {
      if (!recipient || !amount || parseFloat(amount) <= 0) return;
      setState({ status: "estimating", estimate: null, result: null, error: null });
      try {
        const est = await estimateSend(recipient, amount, balance);
        setState({ status: "ready", estimate: est, result: null, error: null });
      } catch (err: any) {
        setState({ status: "error", estimate: null, result: null, error: err.message });
      }
    },
    []
  );

  const confirmSend = useCallback(async (recipient: string, amount: string) => {
    setState((prev) => ({ ...prev, status: "sending", error: null }));
    try {
      const res = await sendUsdc(recipient, amount);
      setState({ status: "success", estimate: null, result: res, error: null });
    } catch (err: any) {
      setState((prev) => ({ ...prev, status: "error", error: err.message }));
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle", estimate: null, result: null, error: null });
  }, []);

  return {
    status: state.status,
    estimate: state.estimate,
    result: state.result,
    error: state.error,
    getEstimate,
    confirmSend,
    reset,
  };
}