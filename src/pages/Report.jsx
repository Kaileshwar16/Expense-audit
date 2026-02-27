import { G, css } from "../utils/theme";
import { fmt } from "../utils/helpers";
import { POLICY_LIMITS } from "../data/mockData";

export default function Report({ expenses }) {
  const total      = expenses.reduce((s, e) => s + e.amount, 0);
  const approved   = expenses.filter((e) => e.status === "Approved");
  const rejected   = expenses.filter((e) => e.status === "High Risk");
  const review     = expenses.filter((e) => e.status === "Needs Review");
  const flagged    = expenses.filter((e) => e.flags.length > 0);
  const approvedAmt = approved.reduce((s, e) => s + e.amount, 0);
  const rejectedAmt = rejected.reduce((s, e) => s + e.amount, 0);
  const savedAmt    = rejected.reduce((s, e) => s + Math.max(0, e.amount - (POLICY_LIMITS[e.category] || 0)), 0);

  const flagCounts = {};
  expenses.forEach((e) => e.flags.forEach((f) => { flagCounts[f] = (flagCounts[f] || 0) + 1; }));

  const catRisk = {};
  expenses.forEach((e) => {
    if (!catRisk[e.category]) catRisk[e.category] = { total: 0, flagged: 0 };
    catRisk[e.category].total++;
    if (e.flags.length > 0) catRisk[e.category].flagged++;
  });

  // ML summary stats
  const mlScored      = expenses.filter((e) => e.fraudProbability != null);
  const avgFraudProb  = mlScored.length ? (mlScored.reduce((s, e) => s + e.fraudProbability, 0) / mlScored.length * 100).toFixed(1) : null;

  return (
    <div>
      <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "start" }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.05em" }}>MONTHLY AUDIT REPORT</div>
          <div style={{ fontSize: 12, color: G.muted }}>June – July 2025 · Generated {new Date().toLocaleDateString("en-IN")}</div>
        </div>
        <button style={css.btn()} onClick={() => window.print()}>⬇ DOWNLOAD PDF</button>
      </div>

      {/* Executive Summary */}
      <div style={{ ...css.card, marginBottom: "1.5rem", background: `linear-gradient(135deg, ${G.surface} 0%, ${G.accentSoft}33 100%)` }}>
        <div style={{ fontSize: 11, color: G.muted, letterSpacing: "0.1em", marginBottom: "1.5rem" }}>EXECUTIVE SUMMARY</div>
        <div style={css.grid4}>
          {[
            { label: "Total Expenditure", value: fmt(total),       color: G.text    },
            { label: "Approved Amount",   value: fmt(approvedAmt), color: G.success },
            { label: "High-Risk Amount",  value: fmt(rejectedAmt), color: G.danger  },
            { label: "Potential Savings", value: fmt(savedAmt),    color: G.warning },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 11, color: G.muted, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ML stats row */}
        {avgFraudProb && (
          <div style={{ marginTop: "1.5rem", paddingTop: "1rem", borderTop: `1px solid ${G.border}`, display: "flex", gap: "2rem", fontSize: 12, color: G.muted }}>
            <span>ML-scored claims: <strong style={{ color: G.text }}>{mlScored.length}</strong></span>
            <span>Avg fraud probability: <strong style={{ color: G.warning }}>{avgFraudProb}%</strong></span>
            <span>Model: <strong style={{ color: G.accent }}>Random Forest + Isolation Forest</strong></span>
          </div>
        )}
      </div>

      <div style={css.grid2}>
        {/* Status Summary */}
        <div style={css.card}>
          <div style={css.h3}>CLAIM STATUS SUMMARY</div>
          <table style={{ ...css.table, marginTop: "1rem" }}>
            <thead>
              <tr>{["Status","Count","Amount","Share"].map((h) => <th key={h} style={css.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[
                { s: "Approved",     arr: approved, color: G.success },
                { s: "Needs Review", arr: review,   color: G.warning },
                { s: "High Risk",    arr: rejected,  color: G.danger  },
              ].map(({ s, arr, color }) => (
                <tr key={s}>
                  <td style={css.td}><span style={css.tag(color)}>{s}</span></td>
                  <td style={css.td}>{arr.length}</td>
                  <td style={css.td}>{fmt(arr.reduce((x, e) => x + e.amount, 0))}</td>
                  <td style={css.td}>{Math.round(arr.length / expenses.length * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top Violations */}
        <div style={css.card}>
          <div style={css.h3}>TOP VIOLATION TYPES</div>
          <div style={{ marginTop: "1rem" }}>
            {Object.entries(flagCounts).sort((a, b) => b[1] - a[1]).map(([flag, count]) => (
              <div key={flag} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${G.border}22` }}>
                <span style={{ fontSize: 13 }}>{flag}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 80, height: 4, background: G.surface2, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${Math.round(count / flagged.length * 100)}%`, height: "100%", background: G.danger }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: G.danger, minWidth: 20 }}>{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Risk */}
      <div style={{ ...css.card, marginTop: "1.5rem" }}>
        <div style={css.h3}>RISK BY CATEGORY</div>
        <table style={{ ...css.table, marginTop: "1rem" }}>
          <thead>
            <tr>{["Category","Policy Limit","Total Claims","Flagged","Flag Rate","Risk Level"].map((h) => <th key={h} style={css.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {Object.entries(catRisk).map(([cat, { total: t, flagged: f }]) => {
              const rate       = Math.round(f / t * 100);
              const level      = rate < 20 ? "Low" : rate < 40 ? "Medium" : "High";
              const levelColor = rate < 20 ? G.success : rate < 40 ? G.warning : G.danger;
              return (
                <tr key={cat}>
                  <td style={css.td}>{cat}</td>
                  <td style={css.td}>{fmt(POLICY_LIMITS[cat])}</td>
                  <td style={css.td}>{t}</td>
                  <td style={css.td}>{f}</td>
                  <td style={css.td}>{rate}%</td>
                  <td style={css.td}><span style={css.tag(levelColor)}>{level}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Conclusions */}
      <div style={{ ...css.card, marginTop: "1.5rem" }}>
        <div style={css.h3}>AUDIT CONCLUSIONS & RECOMMENDATIONS</div>
        <div style={{ fontSize: 13, lineHeight: 1.9, color: "#d4d4d8", marginTop: "1rem" }}>
          <p>The automated audit system processed <strong>{expenses.length} expense claims</strong> totaling <strong>{fmt(total)}</strong> for the period June–July 2025. The system flagged <strong>{flagged.length} claims ({Math.round(flagged.length / expenses.length * 100)}%)</strong> for manual review.</p>
          <p style={{ marginTop: "0.75rem" }}>Key findings: <strong>{flagCounts["Exceeds Policy Limit"] || 0}</strong> claims exceeded category limits. <strong>{flagCounts["Duplicate Claim"] || 0}</strong> potential duplicate submissions were detected. The ML anomaly detection engine identified high-frequency submission patterns in the Sales department.</p>
          <p style={{ marginTop: "0.75rem" }}>Recommended actions: (1) Escalate all High Risk claims to senior auditor review. (2) Investigate duplicate claim patterns. (3) Review policy limits for Travel and Hotel categories as over-limit submissions represent the highest fraud vector.</p>
        </div>
      </div>
    </div>
  );
}
