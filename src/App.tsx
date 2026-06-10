import { useState } from "react";
import { SendPanel } from "./components/SendPanel";
import { SpendingChart } from "./components/SpendingChart";
import { SavingsPanel } from "./components/SavingsPanel";
import { useArcWallet } from "./hooks/useArcWallet";
import { shortenAddress } from "./wallet/arcWallet";

function App() {
  const { state, connect, switchToArc, refresh } = useArcWallet();
  const [tab, setTab] = useState<"home" | "send" | "spending" | "savings">("home");

  return (
    <div style={{ minHeight: "100vh", background: "#f5f6fa", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
      <div style={{ width: "100%", maxWidth: 400, fontFamily: "system-ui, sans-serif", color: "#111" }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 20, textAlign: "center", color: "#111" }}>
          Arc Finance
        </h1>

        {state.status === "disconnected" && (
          <button onClick={connect} style={{ width: "100%", padding: "12px", background: "#1a56ff", color: "#fff", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 500, cursor: "pointer" }}>
            Ket noi vi Arc
          </button>
        )}

        {state.status === "connecting" && (
          <p style={{ textAlign: "center", color: "#666" }}>Dang ket noi...</p>
        )}

        {state.status === "error" && (
          <div style={{ background: "#fcebeb", borderRadius: 12, padding: "1rem" }}>
            <p style={{ margin: "0 0 8px", fontWeight: 500, color: "#111" }}>Loi ket noi</p>
            <p style={{ margin: "0 0 8px", fontSize: 13, color: "#666" }}>{state.message}</p>
            <button onClick={connect} style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #ccc", background: "#fff", cursor: "pointer", color: "#111" }}>Thu lai</button>
          </div>
        )}

        {state.status === "wrong_network" && (
          <div style={{ background: "#faeeda", borderRadius: 12, padding: "1rem" }}>
            <p style={{ margin: "0 0 8px", color: "#111" }}>{shortenAddress(state.address)}</p>
            <button onClick={switchToArc} style={{ width: "100%", padding: "10px", background: "#1a56ff", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
              Chuyen sang Arc Testnet
            </button>
          </div>
        )}

        {state.status === "connected" && (
          <>
            <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#e8eeff", color: "#0c447c", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
                  {state.address.slice(2, 4).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontFamily: "monospace", fontSize: 13, color: "#333" }}>{shortenAddress(state.address)}</span>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "#e8eeff", color: "#0c447c", fontWeight: 500 }}>Arc Testnet</span>
                  </div>
                  <p style={{ fontSize: 20, fontWeight: 600, margin: 0, color: "#111" }}>
                    {parseFloat(state.balanceUsdc).toLocaleString("vi-VN", { minimumFractionDigits: 2 })}
                    <span style={{ fontSize: 13, color: "#666", fontWeight: 400, marginLeft: 4 }}>USDC</span>
                  </p>
                </div>
                <button onClick={refresh} style={{ width: 32, height: 32, border: "1px solid #ddd", borderRadius: 8, background: "#fff", cursor: "pointer", fontSize: 16, color: "#111" }}>
                  ↻
                </button>
              </div>
              <div style={{ display: "flex", gap: 12, fontSize: 11, color: "#888", paddingTop: 10, borderTop: "1px solid #f0f0f0" }}>
                <span>Gas: USDC</span>
                <span>Finality duoi 1s</span>
                <a href={"https://testnet.arcscan.app/address/" + state.address} target="_blank" rel="noreferrer" style={{ color: "#1a56ff", textDecoration: "none", marginLeft: "auto" }}>ArcScan</a>
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 16, background: "#e8eeff", borderRadius: 10, padding: 4 }}>
              <button
                onClick={() => setTab("home")}
                style={{ flex: 1, padding: "9px", border: "none", borderRadius: 7, background: tab === "home" ? "#fff" : "transparent", fontWeight: tab === "home" ? 600 : 400, cursor: "pointer", fontSize: 14, color: "#111", fontFamily: "system-ui" }}
              >
                Tong quan
              </button>
              <button
                onClick={() => setTab("send")}
                style={{ flex: 1, padding: "9px", border: "none", borderRadius: 7, background: tab === "send" ? "#fff" : "transparent", fontWeight: tab === "send" ? 600 : 400, cursor: "pointer", fontSize: 14, color: "#111", fontFamily: "system-ui" }}
              >
                Gui USDC
              </button>
              <button
                onClick={() => setTab("spending")}
                style={{ flex: 1, padding: "9px", border: "none", borderRadius: 7, background: tab === "spending" ? "#fff" : "transparent", fontWeight: tab === "spending" ? 600 : 400, cursor: "pointer", fontSize: 14, color: "#111", fontFamily: "system-ui" }}
              >
                Chi tieu
              </button>
              <button
                onClick={() => setTab("savings")}
                style={{ flex: 1, padding: "9px", border: "none", borderRadius: 7, background: tab === "savings" ? "#fff" : "transparent", fontWeight: tab === "savings" ? 600 : 400, cursor: "pointer", fontSize: 14, color: "#111", fontFamily: "system-ui" }}
              >
                Tiet kiem
              </button>
            </div>

            {tab === "home" && (
              <div style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: "16px", textAlign: "center", color: "#888" }}>
                <p style={{ margin: 0 }}>Lich su giao dich se hien thi o day.</p>
              </div>
            )}

            {tab === "send" && (
              <SendPanel balanceUsdc={state.balanceUsdc} onSuccess={refresh} />
            )}
            {tab === "spending" && <SpendingChart />}
            {tab === "savings" && <SavingsPanel />}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
