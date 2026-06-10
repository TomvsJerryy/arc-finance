import type { CSSProperties } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Transaction {
  id: string;
  date: string;
  recipient: string;
  amount: number;
  category: string;
}

const MOCK_TXS: Transaction[] = [
  { id: "1", date: "2026-06-01", recipient: "0xABC...111", amount: 5.0, category: "An uong" },
  { id: "2", date: "2026-06-03", recipient: "0xABC...222", amount: 12.5, category: "Mua sam" },
  { id: "3", date: "2026-06-05", recipient: "0xABC...333", amount: 3.2, category: "Di lai" },
  { id: "4", date: "2026-06-07", recipient: "0xABC...444", amount: 8.0, category: "An uong" },
  { id: "5", date: "2026-06-10", recipient: "0xABC...555", amount: 20.0, category: "Hoa don" },
  { id: "6", date: "2026-06-12", recipient: "0xABC...666", amount: 6.5, category: "Mua sam" },
  { id: "7", date: "2026-06-15", recipient: "0xABC...777", amount: 4.0, category: "Di lai" },
  { id: "8", date: "2026-06-18", recipient: "0xABC...888", amount: 9.0, category: "An uong" },
];

const COLORS = ["#1a56ff", "#0f9d6e", "#f59e0b", "#ef4444", "#8b5cf6"];

export function SpendingChart() {
  const total = MOCK_TXS.reduce((sum, t) => sum + t.amount, 0);

  const byCategory = MOCK_TXS.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(byCategory).map(([name, value]) => ({ name, value }));

  return (
    <div style={s.card}>
      <div style={s.header}>
        <span style={s.title}>Chi tieu thang 6/2026</span>
        <span style={s.total}>{total.toFixed(2)} USDC</span>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
            {pieData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(val: any) => [`${Number(val).toFixed(2)} USDC`]} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      <div style={s.categoryList}>
        {pieData.map((item, i) => (
          <div key={item.name} style={s.categoryRow}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: COLORS[i % COLORS.length] }} />
              <span style={s.catName}>{item.name}</span>
            </div>
            <span style={s.catAmount}>{item.value.toFixed(2)} USDC</span>
          </div>
        ))}
      </div>

      <div style={s.divider} />

      <p style={s.sectionTitle}>Giao dich gan day</p>
      <div style={s.txList}>
        {MOCK_TXS.slice().reverse().map((tx) => (
          <div key={tx.id} style={s.txRow}>
            <div>
              <p style={s.txRecipient}>{tx.recipient}</p>
              <p style={s.txDate}>{tx.date} · {tx.category}</p>
            </div>
            <span style={s.txAmount}>-{tx.amount.toFixed(2)} USDC</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s: Record<string, CSSProperties> = {
  card: { background: "#fff", border: "1px solid #e0e0e0", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12, color: "#111" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 14, fontWeight: 600, color: "#111" },
  total: { fontSize: 15, fontWeight: 700, color: "#1a56ff" },
  categoryList: { display: "flex", flexDirection: "column", gap: 8 },
  categoryRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  catName: { fontSize: 13, color: "#333" },
  catAmount: { fontSize: 13, fontWeight: 500, color: "#111" },
  divider: { borderTop: "1px solid #f0f0f0" },
  sectionTitle: { fontSize: 12, fontWeight: 600, color: "#888", margin: 0, textTransform: "uppercase" },
  txList: { display: "flex", flexDirection: "column", gap: 10 },
  txRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  txRecipient: { fontSize: 13, fontFamily: "monospace", color: "#333", margin: 0 },
  txDate: { fontSize: 11, color: "#999", margin: "2px 0 0" },
  txAmount: { fontSize: 13, fontWeight: 500, color: "#ef4444" },
};