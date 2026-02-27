import { G, css } from "../utils/theme";
import { fmt, statusFg, statusBg } from "../utils/helpers";
import RiskBar from "../components/RiskBar";

export default function Dashboard({ expenses, onSelect }) {
  const total       = expenses.reduce((s, e) => s + e.amount, 0);
  const highRisk    = expenses.filter((e) => e.status === "High Risk").length;
  const needsReview = expenses.filter((e) => e.status === "Needs Review").length;
  const approved    = expenses.filter((e) => e.status === "Approved").length;
  const flaggedAmt  = expenses.filter((e) => e.flags.length > 0).reduce((s, e) => s + e.amount, 0);
  const flagged     = expenses.filter((e) => e.status !== "Approved").slice(0, 20);

  const catTotals = {};
  expenses.forEach((e) => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.05em", marginBottom: 4 }}>AUDIT COMMAND CENTER</div>
        <div style={{ fontSize: 12, color: G.muted }}>Fiscal Period: June–July 2025 · {expenses.length} claims under review</div>
      </div>

      {/* Stat Cards */}
      <div style={{ ...css.grid4, marginBottom: "2rem" }}>
        {[
          { label: "Total Claims",   value: fmt(total),      sub: `${expenses.length} expenses`,    accent: G.accent   },
          { label: "High Risk",      value: highRisk,         sub: "Immediate review needed",        accent: G.danger   },
          { label: "Needs Review",   value: needsReview,      sub: "Pending auditor action",         accent: G.warning  },
          { label: "Flagged Amount", value: fmt(flaggedAmt),  sub: "Potentially fraudulent",         accent: "#f97316"  },
        ].map((s) => (
          <div key={s.label} style={css.statCard(s.accent)}>
            <div style={{ fontSize: 11, color: G.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.accent }}>{s.value}</div>
            <div style={{ fontSize: 11, color: G.muted, marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={css.grid2}>
        <div style={css.card}>
          <div style={css.h3}>CATEGORY SPEND BREAKDOWN</div>
          <div style={{ marginTop: "1rem" }}>
            {Object.entries(catTotals).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
              const pct = Math.round((amt / total) * 100);
              return (
                <div key={cat} style={{ marginBottom: "0.75rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                    <span>{cat}</span><span style={{ color: G.muted }}>{fmt(amt)}</span>
                  </div>
                  <div style={{ height: 6, background: G.surface2, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: G.accent, borderRadius: 3 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={css.card}>
          <div style={css.h3}>STATUS DISTRIBUTION</div>
          <div style={{ marginTop: "1rem" }}>
            {[
              { label: "Approved",     count: approved,    color: G.success },
              { label: "Needs Review", count: needsReview, color: G.warning },
              { label: "High Risk",    count: highRisk,    color: G.danger  },
            ].map((s) => {
              const pct = Math.round((s.count / expenses.length) * 100);
              return (
                <div key={s.label} style={{ marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: s.color }}>{s.label}</span>
                    <span>{s.count} ({pct}%)</span>
                  </div>
                  <div style={{ height: 10, background: G.surface2, borderRadius: 5, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: s.color, borderRadius: 5 }} />
                  </div>
                </div>
              );
            })}
            <div style={{ paddingTop: "1rem", borderTop: `1px solid ${G.border}`, fontSize: 12, color: G.muted }}>
              Fraud Detection Engine: <span style={{ color: G.success }}>ACTIVE</span> · Last scan: 2 min ago
            </div>
          </div>
        </div>
      </div>

      {/* Priority Queue */}
      <div style={{ ...css.card, marginTop: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div style={css.h3}>FLAGGED EXPENSES — PRIORITY QUEUE</div>
          <span style={css.tag(G.danger)}>{flagged.length} items</span>
        </div>
        <table style={css.table}>
          <thead>
            <tr>{["ID","Employee","Category","Amount","Flags","Risk","Status"].map((h) => <th key={h} style={css.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {flagged.map((exp) => (
              <tr key={exp.id} style={{ cursor: "pointer" }} onClick={() => onSelect(exp)}
                onMouseEnter={(e) => (e.currentTarget.style.background = G.surface2)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                <td style={{ ...css.td, color: G.accent, fontWeight: 700 }}>{exp.id}</td>
                <td style={css.td}><div style={{ fontWeight: 600 }}>{exp.empName}</div><div style={{ fontSize: 11, color: G.muted }}>{exp.dept}</div></td>
                <td style={css.td}>{exp.category}</td>
                <td style={{ ...css.td, fontWeight: 700 }}>{fmt(exp.amount)}</td>
                <td style={css.td}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {exp.flags.map((f) => <span key={f} style={{ ...css.tag(G.danger), fontSize: 10 }}>{f}</span>)}
                    {exp.flags.length === 0 && <span style={{ color: G.muted, fontSize: 11 }}>—</span>}
                  </div>
                </td>
                <td style={{ ...css.td, minWidth: 120 }}><RiskBar score={exp.risk} /></td>
                <td style={css.td}><span style={{ ...css.tag(statusFg(exp.status)), background: statusBg(exp.status) }}>{exp.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
