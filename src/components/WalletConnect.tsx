import { useArcWallet } from "../hooks/useArcWallet";
import { shortenAddress } from "../wallet/arcWallet";
import type { CSSProperties } from "react";

export function WalletConnect() {
  const { state, connect, switchToArc, refresh } = useArcWallet();

  if (typeof window !== "undefined" && !(window as any).ethereum) {
    return (
      <div style={styles.card}>
        <p style={styles.title}>Chua tim thay vi</p>
        <p style={styles.sub}>Hay cai MetaMask hoac Rabby.</p>
      </div>
    );
  }

  if (state.status === "disconnected") {
    return (
      <button style={styles.btnPrimary} onClick={connect}>Ket noi vi Arc</button>
    );
  }

  if (state.status === "connecting") {
    return (
      <div style={styles.card}>
        <p style={styles.sub}>Vui long xac nhan trong vi cua ban</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div style={{ ...styles.card, background: "#fcebeb" }}>
        <p style={styles.title}>Loi ket noi</p>
        <p style={styles.sub}>{state.message}</p>
        <button style={styles.btnGhost} onClick={connect}>Thu lai</button>
      </div>
    );
  }

  if (state.status === "wrong_network") {
    return (
      <div style={{ ...styles.card, background: "#faeeda" }}>
        <p style={styles.title}>{shortenAddress(state.address)}</p>
        <p style={styles.sub}>Vui long chuyen sang Arc Testnet.</p>
        <button style={styles.btnPrimary} onClick={switchToArc}>Chuyen sang Arc Testnet</button>
      </div>
    );
  }

  const arcScanUrl = "https://testnet.arcscan.app/address/" + state.address;

  return (
    <div style={styles.card}>
      <div style={styles.row}>
        <div style={styles.avatar}>{state.address.slice(2, 4).toUpperCase()}</div>
        <div style={{ flex: 1 }}>
          <div style={styles.row}>
            <span style={styles.addr}>{shortenAddress(state.address)}</span>
            <span style={styles.badge}>Arc Testnet</span>
          </div>
          <p style={styles.balance}>
            {parseFloat(state.balanceUsdc).toLocaleString("vi-VN", { minimumFractionDigits: 2 })}{" "}
            <span style={styles.currency}>USDC</span>
          </p>
        </div>
        <button style={styles.btnIcon} onClick={refresh} title="Lam moi">↻</button>
      </div>
      <div style={styles.meta}>
        <span>Gas: USDC</span>
        <span>Finality duoi 1s</span>
        <a href={arcScanUrl} target="_blank" rel="noreferrer" style={styles.link}>ArcScan</a>
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  card: { background: "#fff", border: "0.5px solid rgba(0,0,0,0.12)", borderRadius: 12, padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: 6, fontFamily: "system-ui, sans-serif" },
  title: { fontSize: 15, fontWeight: 500, margin: 0 },
  sub: { fontSize: 13, color: "#666", margin: 0 },
  row: { display: "flex", alignItems: "center", gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: "50%", background: "#e8eeff", color: "#0c447c", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 500, flexShrink: 0 },
  addr: { fontFamily: "monospace", fontSize: 13, color: "#333" },
  badge: { fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "#e8eeff", color: "#0c447c", fontWeight: 500 },
  balance: { fontSize: 20, fontWeight: 500, margin: "2px 0 0", color: "#111" },
  currency: { fontSize: 13, color: "#666", fontWeight: 400 },
  meta: { display: "flex", gap: 12, fontSize: 11, color: "#888", paddingTop: 8, borderTop: "0.5px solid rgba(0,0,0,0.08)", flexWrap: "wrap" },
  link: { color: "#1a56ff", textDecoration: "none", marginLeft: "auto" },
  btnPrimary: { padding: "11px 16px", background: "#1a56ff", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer", width: "100%" },
  btnGhost: { padding: "7px 12px", background: "transparent", border: "0.5px solid rgba(0,0,0,0.15)", borderRadius: 8, fontSize: 13, cursor: "pointer", marginTop: 4 },
  btnIcon: { width: 32, height: 32, padding: 0, background: "transparent", border: "0.5px solid rgba(0,0,0,0.15)", borderRadius: 8, fontSize: 16, cursor: "pointer", flexShrink: 0 },
};
