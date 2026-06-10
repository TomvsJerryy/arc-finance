import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

interface QrScannerProps {
  onScan: (address: string) => void;
  onClose: () => void;
}

export function QrScanner({ onScan, onClose }: QrScannerProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let html5QrCode: any;

    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (!divRef.current) return;
      html5QrCode = new Html5Qrcode("qr-reader");
      scannerRef.current = html5QrCode;

      html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText: string) => {
          const address = decodedText.startsWith("ethereum:")
            ? decodedText.split(":")[1].split("@")[0]
            : decodedText;
          html5QrCode.stop().then(() => onScan(address));
        },
        () => {}
      ).catch((err: any) => setError("Khong the mo camera: " + err));
    });

    return () => {
      scannerRef.current?.stop().catch(() => {});
    };
  }, [onScan]);

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.header}>
          <span style={s.title}>Quet ma QR</span>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>
        {error ? (
          <p style={s.error}>{error}</p>
        ) : (
          <p style={s.hint}>Huong camera vao ma QR cua vi nguoi nhan</p>
        )}
        <div id="qr-reader" ref={divRef} style={s.reader} />
      </div>
    </div>
  );
}

const s: Record<string, CSSProperties> = {
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#fff", borderRadius: 16, padding: "20px", width: "90%", maxWidth: 380, display: "flex", flexDirection: "column", gap: 12 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 16, fontWeight: 600, color: "#111" },
  closeBtn: { background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#666" },
  hint: { fontSize: 13, color: "#666", margin: 0, textAlign: "center" },
  error: { fontSize: 13, color: "#a32d2d", margin: 0, textAlign: "center" },
  reader: { width: "100%", borderRadius: 8, overflow: "hidden" },
};