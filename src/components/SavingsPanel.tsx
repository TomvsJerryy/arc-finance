import { useState, useEffect, useCallback } from "react";
import type { CSSProperties } from "react";
import { BrowserProvider, Contract, parseUnits, formatUnits, getAddress } from "ethers";

const YIELD_POOL_ADDRESS = "0xe71317e215edc85f9a22ebe98be6d0e686cd3473";
const USDC_ADDRESS = getAddress("0x3600000000000000000000000000000000000000");

const YIELD_POOL_ABI = [
  "function deposit(uint256 amount) external",
  "function withdraw(uint256 amount) external",
  "function deposited(address) external view returns (uint256)",
  "function pendingYield(address) external view returns (uint256)",
  "event Deposited(address indexed user, uint256 amount)",
  "event Withdrawn(address indexed user, uint256 amount, uint256 yield)",
];

const ERC20_ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
];

function getEthereum(): any {
  return (window as any).ethereum ?? null;
}

interface SavingsState {
  deposited: string;
  earned: string;
}

export function SavingsPanel({ walletAddress }: { walletAddress?: string }) {
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<"deposit" | "withdraw">("deposit");
  const [status, setStatus] = useState<"idle" | "approving" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [txHash, setTxHash] = useState("");
  const [savings, setSavings] = useState<SavingsState>({ deposited: "0.00", earned: "0.0000" });
  const [isLoadingData, setIsLoadingData] = useState(false);

  const loadSavingsData = useCallback(async () => {
    const eth = getEthereum();
    if (!walletAddress || !eth) return;
    setIsLoadingData(true);
    try {
      const provider = new BrowserProvider(eth);
      const pool = new Contract(YIELD_POOL_ADDRESS, YIELD_POOL_ABI, provider);
      const [bal, earned] = await Promise.all([
        pool.deposited(walletAddress),
        pool.pendingYield(walletAddress),
      ]);
      setSavings({
        deposited: parseFloat(formatUnits(bal, 6)).toFixed(2),
        earned: parseFloat(formatUnits(earned, 6)).toFixed(4),
      });
    } catch (e) {
      // giữ nguyên nếu lỗi
    } finally {
      setIsLoadingData(false);
    }
  }, [walletAddress]);

  useEffect(() => { loadSavingsData(); }, [loadSavingsData]);

  const handleConfirm = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    const eth = getEthereum();
    if (!eth) { setStatus("error"); setErrorMsg("Khong tim thay MetaMask"); return; }

    setStatus("idle");
    setErrorMsg("");
    setTxHash("");

    try {
      const provider = new BrowserProvider(eth);
      const signer = await provider.getSigner();
      const amountWei = parseUnits(amount, 6);

      if (mode === "deposit") {
        setStatus("approving");
        const usdc = new Contract(USDC_ADDRESS, ERC20_ABI, signer);
        const approveTx = await usdc.approve(YIELD_POOL_ADDRESS, amountWei * BigInt(2));
        await approveTx.wait();
        setStatus("loading");
        const pool = new Contract(YIELD_POOL_ADDRESS, YIELD_POOL_ABI, signer);
        const tx = await pool.deposit(amountWei);
        const receipt = await tx.wait();
        setTxHash(receipt.hash);
      } else {
        setStatus("loading");
        const pool = new Contract(YIELD_POOL_ADDRESS, YIELD_POOL_ABI, signer);
        const tx = await pool.withdraw(amountWei);
        const receipt = await tx.wait();
        setTxHash(receipt.hash);
      }

      setAmount("");
      setStatus("success");
      await loadSavingsData();
      setTimeout(() => setStatus("idle"), 5000);
    } catch (e: any) {
      setStatus("error");
      setErrorMsg(e?.reason || e?.shortMessage || e?.message?.slice(0, 100) || "Giao dich that bai");
      setTimeout(() => setStatus("idle"), 5000);
    }
  };

  const apy = 4.80;
  const projected = (parseFloat(savings.deposited) * apy / 100) / 12;
  const isSubmitting = status === "approving" || status === "loading";

  return (
    <div style={s.card}>
      <div style={s.header}>
        <div>
          <p style={s.label}>Tiet kiem USYC</p>
          <p style={s.sub}>U.S. Treasury Yield · Arc Network</p>
        </div>
        <div style={s.apyBadge}>{apy.toFixed(2)}% APY</div>
      </div>

      <div style={s.statsRow}>
        <div style={s.statBox}>
          <p style={s.statLabel}>DA GUI</p>
          <p style={s.statValue}>{isLoadingData ? "..." : savings.deposited}</p>
          <p style={s.statUnit}>USDC</p>
        </div>
        <div style={s.statBox}>
          <p style={s.statLabel}>LAI TICH LUY</p>
          <p style={{ ...s.statValue, color: "#0f9d6e" }}>{isLoadingData ? "..." : savings.earned}</p>
          <p style={s.statUnit}>USDC</p>
        </div>
        <div style={s.statBox}>
          <p style={s.statLabel}>DU KIEN/THANG</p>
          <p style={s.statValue}>{isLoadingData ? "..." : projected.toFixed(2)}</p>
          <p style={s.statUnit}>USDC</p>
        </div>
      </div>

      <div style={s.infoBox}>
        <span>🔒 USYC on-chain</span>
        <span>⚡ Finality duoi 1s</span>
        <button onClick={loadSavingsData} style={s.refreshBtn}>↻ Lam moi</button>
      </div>

      <div style={s.tabRow}>
        <button onClick={() => setMode("deposit")} style={{ ...s.tabBtn, background: mode === "deposit" ? "#1a56ff" : "#f0f0f0", color: mode === "deposit" ? "#fff" : "#333" }}>
          Gui them
        </button>
        <button onClick={() => setMode("withdraw")} style={{ ...s.tabBtn, background: mode === "withdraw" ? "#1a56ff" : "#f0f0f0", color: mode === "withdraw" ? "#fff" : "#333" }}>
          Rut tien
        </button>
      </div>

      <div style={s.field}>
        <label style={s.fieldLabel}>So tien USDC</label>
        <input style={s.input} type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={isSubmitting} min="0" step="0.01" />
        {mode === "withdraw" && parseFloat(savings.deposited) > 0 && (
          <button onClick={() => setAmount(savings.deposited)} style={s.maxBtn}>Max: {savings.deposited} USDC</button>
        )}
      </div>

      {status === "approving" && <div style={s.infoAlert}>⏳ Dang phe duyet USDC... Xac nhan trong MetaMask</div>}
      {status === "loading" && <div style={s.infoAlert}>⏳ Dang xu ly giao dich... Xac nhan trong MetaMask</div>}
      {status === "success" && (
        <div style={s.successBox}>
          ✓ {mode === "deposit" ? "Gui tien thanh cong!" : "Rut tien thanh cong!"}
          {txHash && <a href={`https://testnet.arcscan.app/tx/${txHash}`} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: "#0f9d6e", display: "block", marginTop: 4 }}>Xem tren ArcScan ↗</a>}
        </div>
      )}
      {status === "error" && <div style={s.errorBox}>⚠ {errorMsg}</div>}

      <button
        style={{ ...s.btnPrimary, opacity: amount && parseFloat(amount) > 0 && !isSubmitting ? 1 : 0.5, cursor: isSubmitting ? "not-allowed" : "pointer" }}
        onClick={handleConfirm}
        disabled={!amount || parseFloat(amount) <= 0 || isSubmitting}
      >
        {status === "approving" ? "Dang phe duyet..." : status === "loading" ? "Dang gui..." : mode === "deposit" ? "Xac nhan gui" : "Xac nhan rut"}
      </button>

      <p style={s.disclaimer}>* USYC la san pham yield-bearing tu U.S. Treasury tren Arc Network. Chi dung tren Testnet.</p>
    </div>
  );
}

const s: Record<string, CSSProperties> = {
  card: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 14, color: "#111", fontFamily: "system-ui" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  label: { fontSize: 15, fontWeight: 600, margin: 0, color: "#111" },
  sub: { fontSize: 11, color: "#888", margin: "2px 0 0" },
  apyBadge: { background: "#e1f5ee", color: "#0f9d6e", fontWeight: 700, fontSize: 14, padding: "6px 12px", borderRadius: 99 },
  statsRow: { display: "flex", gap: 8 },
  statBox: { flex: 1, background: "#f8f9ff", borderRadius: 10, padding: "10px 8px", textAlign: "center" },
  statLabel: { fontSize: 10, color: "#888", margin: 0, textTransform: "uppercase" },
  statValue: { fontSize: 18, fontWeight: 700, margin: "4px 0 0", color: "#111" },
  statUnit: { fontSize: 10, color: "#aaa", margin: 0 },
  infoBox: { display: "flex", gap: 8, flexWrap: "wrap", fontSize: 11, color: "#666", background: "#f8f9ff", borderRadius: 8, padding: "8px 12px", alignItems: "center" },
  refreshBtn: { marginLeft: "auto", background: "none", border: "none", color: "#1a56ff", cursor: "pointer", fontSize: 12 },
  tabRow: { display: "flex", gap: 8 },
  tabBtn: { flex: 1, padding: "9px", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" },
  field: { display: "flex", flexDirection: "column", gap: 5 },
  fieldLabel: { fontSize: 12, color: "#555", fontWeight: 500 },
  input: { padding: "10px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, background: "#fff", color: "#111", boxSizing: "border-box", width: "100%" },
  maxBtn: { background: "none", border: "none", color: "#1a56ff", fontSize: 11, cursor: "pointer", padding: 0, textAlign: "left" },
  btnPrimary: { padding: "12px", background: "#1a56ff", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600 },
  infoAlert: { background: "#f0f4ff", color: "#1a56ff", borderRadius: 8, padding: "10px 14px", fontSize: 13 },
  successBox: { background: "#e1f5ee", color: "#0f9d6e", borderRadius: 8, padding: "10px 14px", fontSize: 13, fontWeight: 500 },
  errorBox: { background: "#fce8e8", color: "#c0392b", borderRadius: 8, padding: "10px 14px", fontSize: 13 },
  disclaimer: { fontSize: 10, color: "#aaa", margin: 0, lineHeight: 1.5 },
};
