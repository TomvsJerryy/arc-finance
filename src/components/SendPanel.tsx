import { useState, useCallback } from "react";
import type { CSSProperties } from "react";
import { useSend } from "../hooks/useSend";
import { shortenAddress } from "../wallet/arcWallet";
import { QrScanner } from "./QrScanner";

interface SendPanelProps {
  balanceUsdc: string;
  onSuccess?: () => void;
}

export function SendPanel({ balanceUsdc, onSuccess }: SendPanelProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [showQr, setShowQr] = useState(false);
  const { status, estimate, result, error, getEstimate, confirmSend, reset } = useSend();

  const isValidAddress = recipient.startsWith("0x") && recipient.length === 42;
  const isValidAmount = !!amount && parseFloat(amount) > 0 && parseFloat(amount) <= parseFloat(balanceUsdc);
  const canEstimate = isValidAddress && isValidAmount && status === "idle";

  const handleEstimate = useCallback(() => {
    getEstimate(recipient, amount, balanceUsdc);
  }, [recipient, amount, balanceUsdc, getEstimate]);

  const handleConfirm = useCallback(async () => {
    await confirmSend(recipient, amount);
    onSuccess?.();
  }, [recipient, amount, confirmSend, onSuccess]);

  const handleReset = () => {
    reset();
    setRecipient("");
    setAmount("");
  };

  if (status === "success" && result) {
    return (
      <div style={s.card}>
        <div style={s.successIcon}>✓</div>
        <p style={s.successTitle}>Giao dich thanh cong!</p>
        <p style={s.sub}>Da gui {result.amount} USDC den {shortenAddress(result.recipient)}</p>
        <div style={s.txCard}>
          <div style={s.txRow}>
            <span style={s.txLabel}>Tx Hash</span>
            <span style={s.txValue}>{shortenAddress(result.txHash)}</span>
          </div>
          <div style={s.txRow}>
            <span style={s.txLabel}>Phi thuc te</span>
            <span style={s.txValue}>{result.feeUsdc} USDC</span>
          </div>
          <div style={s.txRow}>
            <span style={s.txLabel}>Finality</span>
            <span style={{ ...s.txValue, color: "#0f9d6e" }}>Xac nhan duoi 1s</span>
          </div>
        </div>
        {result.explorerUrl && (
          <a href={result.explorerUrl} target="_blank" rel="noreferrer" style={s.link}>
            Xem tren ArcScan
          </a>
        )}
        <button style={s.btnGhost} onClick={handleReset}>Giao dich moi</button>
      </div>
    );
  }

  return (
    <div style={s.card}>
      {showQr && (
        <QrScanner
          onScan={(addr) => { setRecipient(addr); setShowQr(false); reset(); }}
          onClose={() => setShowQr(false)}
        />
      )}

      <div style={s.balanceRow}>
        <span style={s.balanceLabel}>So du kha dung</span>
        <span style={s.balanceValue}>{parseFloat(balanceUsdc).toLocaleString("vi-VN", { minimumFractionDigits: 2 })} USDC</span>
      </div>

      <div style={s.field}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <label style={s.label}>Dia chi vi nguoi nhan</label>
          <button style={s.btnQr} onClick={() => setShowQr(true)}>📷 Quet QR</button>
        </div>
        <input
          style={{ ...s.input, ...(recipient && !isValidAddress ? s.inputError : {}) }}
          type="text"
          placeholder="0x..."
          value={recipient}
          onChange={(e) => { setRecipient(e.target.value); reset(); }}
          disabled={status === "sending"}
          spellCheck={false}
        />
        {recipient && !isValidAddress && <p style={s.hintError}>Dia chi phai bat dau bang 0x va du 42 ky tu.</p>}
        {isValidAddress && <p style={s.hintOk}>Dia chi hop le</p>}
      </div>

      <div style={s.field}>
        <label style={s.label}>So tien (USDC)</label>
        <div style={s.amtRow}>
          <input
            style={s.input}
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); reset(); }}
            disabled={status === "sending"}
          />
          <button style={s.btnMax} onClick={() => { setAmount(balanceUsdc); reset(); }}>Max</button>
        </div>
      </div>

      {status === "estimating" && (
        <div style={s.estBox}>
          <span style={{ color: "#555" }}>Dang tinh phi mang Arc...</span>
        </div>
      )}

      {status === "ready" && estimate && (
        <div style={s.estBox}>
          <div style={s.estRow}>
            <span>Gas Arc</span>
            <span>{estimate.gasFeeUsdc} USDC</span>
          </div>
          <div style={{ ...s.estRow, fontWeight: 600, color: "#111" }}>
            <span>Tong thanh toan</span>
            <span>{(parseFloat(amount) + parseFloat(estimate.totalFeeUsdc)).toFixed(2)} USDC</span>
          </div>
          {!estimate.canAfford && <p style={s.hintError}>Khong du so du de tra phi.</p>}
        </div>
      )}

      {status === "error" && error && (
        <div style={s.errorBox}>
          <p style={{ margin: 0, color: "#a32d2d", fontSize: 13 }}>{error}</p>
        </div>
      )}

      <div style={s.actionRow}>
        {status === "idle" && (
          <button style={{ ...s.btnPrimary, opacity: canEstimate ? 1 : 0.5 }} onClick={handleEstimate} disabled={!canEstimate}>
            Xem phi giao dich
          </button>
        )}
        {status === "estimating" && (
          <button style={{ ...s.btnPrimary, opacity: 0.6 }} disabled>Dang tinh...</button>
        )}
        {status === "ready" && estimate && (
          <>
            <button style={{ ...s.btnPrimary, opacity: estimate.canAfford ? 1 : 0.4 }} onClick={handleConfirm} disabled={!estimate.canAfford}>
              Xac nhan gui
            </button>
            <button style={s.btnGhost} onClick={reset}>Huy</button>
          </>
        )}
        {status === "sending" && (
          <button style={{ ...s.btnPrimary, opacity: 0.6 }} disabled>Dang gui...</button>
        )}
      </div>

      <p style={s.footer}>Mang Arc · Finality duoi 1s · Gas ~$0.01</p>
    </div>
  );
}

const s: Record<string, CSSProperties> = {
  card: { display: "flex", flexDirection: "column", gap: 14, fontFamily: "system-ui, sans-serif", fontSize: 14, color: "#111" },
  balanceRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#e1f5ee", borderRadius: 10, padding: "10px 14px" },
  balanceLabel: { fontSize: 12, color: "#085041" },
  balanceValue: { fontSize: 15, fontWeight: 600, color: "#04342c" },
  field: { display: "flex", flexDirection: "column", gap: 5 },
  label: { fontSize: 12, color: "#555", fontWeight: 500 },
  input: { padding: "10px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, fontFamily: "system-ui, sans-serif", width: "100%", background: "#fff", color: "#111", boxSizing: "border-box" },
  inputError: { borderColor: "#a32d2d" },
  hintError: { fontSize: 11, color: "#a32d2d", margin: 0 },
  hintOk: { fontSize: 11, color: "#0f9d6e", margin: 0 },
  amtRow: { display: "flex", gap: 8 },
  btnMax: { padding: "0 14px", background: "#e8eeff", color: "#0c447c", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" },
  btnQr: { background: "none", border: "1px solid #ddd", borderRadius: 6, padding: "3px 8px", fontSize: 11, cursor: "pointer", color: "#1a56ff", fontWeight: 500 },
  estBox: { background: "#f8f9ff", border: "1px solid rgba(26,86,255,0.2)", borderRadius: 10, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6 },
  estRow: { display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555" },
  errorBox: { background: "#fcebeb", borderRadius: 10, padding: "10px 14px" },
  actionRow: { display: "flex", gap: 8 },
  btnPrimary: { flex: 1, padding: "11px 18px", background: "#1a56ff", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  btnGhost: { flex: 1, padding: "11px 18px", background: "#fff", color: "#111", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, cursor: "pointer", fontWeight: 500 },
  footer: { fontSize: 11, color: "#aaa", textAlign: "center", margin: 0 },
  successIcon: { width: 56, height: 56, borderRadius: "50%", background: "#e1f5ee", color: "#0f9d6e", fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" },
  successTitle: { fontSize: 17, fontWeight: 600, textAlign: "center", margin: 0, color: "#111" },
  sub: { fontSize: 13, color: "#555", textAlign: "center", margin: 0 },
  txCard: { background: "#f8f9ff", borderRadius: 10, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6, width: "100%" },
  txRow: { display: "flex", justifyContent: "space-between", fontSize: 13 },
  txLabel: { color: "#777" },
  txValue: { fontFamily: "monospace", color: "#111" },
  link: { color: "#1a56ff", textDecoration: "none", textAlign: "center" },
};
