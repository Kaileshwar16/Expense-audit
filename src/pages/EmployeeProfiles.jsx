import { G, css } from "../utils/theme";
import { fmt } from "../utils/helpers";
import { EMPLOYEES } from "../data/mockData";
import RiskBar from "../components/RiskBar";

export default function EmployeeProfiles({ expenses }) {
  const profiles = EMPLOYEES.map((emp) => {
    const empExp       = expenses.filter((e) => e.empId === emp.id);
    const total        = empExp.reduce((s, e) => s + e.amount, 0);
    const avgRisk      = empExp.length ? Math.round(empExp.reduce((s, e) => s + e.risk, 0) / empExp.length) : 0;
    const flagCount    = empExp.filter((e) => e.flags.length > 0).length;
    const highRiskCount = empExp.filter((e) => e.status === "High Risk").length;

    // Use ML anomaly score if available, else fall back to formula
    const mlScores = empExp.filter((e) => e.fraudProbability != null);
    const anomalyScore = mlScores.length
      ? Math.round(Math.min(100, mlScores.reduce((s, e) => s + e.fraudProbability, 0) / mlScores.length * 60 + (flagCount / Math.max(empExp.length, 1)) * 40))
      : Math.round(Math.min(100, (flagCount / Math.max(empExp.length, 1)) * 150 + avgRisk * 0.4));

    const isAnomaly = anomalyScore > 55;
    return { ...emp, empExp, total, avgRisk, flagCount, highRiskCount, anomalyScore, isAnomaly };
  }).sort((a, b) => b.anomalyScore - a.anomalyScore);

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.05em" }}>EMPLOYEE RISK PROFILES</div>
        <div style={{ fontSize: 12, color: G.muted }}>Behavioral anomaly detection · ML-based spending pattern analysis</div>
      </div>

      <div style={css.grid3}>
        {profiles.map((p) => (
          <div key={p.id} style={{ ...css.card, borderColor: p.isAnomaly ? `${G.danger}55` : G.border }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: G.muted }}>{p.id} · {p.dept}</div>
              </div>
              {p.isAnomaly && <span style={css.tag(G.danger)}>⚠ ANOMALY</span>}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <div style={css.label}>Anomaly Score</div>
              <RiskBar score={p.anomalyScore} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              {[
                { k: "Total Claims",  v: fmt(p.total) },
                { k: "Avg Monthly",   v: fmt(p.avgMonthly) },
                { k: "Submissions",   v: p.empExp.length },
                { k: "Flagged",       v: `${p.flagCount} (${p.empExp.length ? Math.round(p.flagCount / p.empExp.length * 100) : 0}%)` },
              ].map(({ k, v }) => (
                <div key={k}>
                  <div style={{ fontSize: 10, color: G.muted, letterSpacing: "0.08em", textTransform: "uppercase" }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>

            {p.highRiskCount > 0 && (
              <div style={{ background: `${G.danger}15`, border: `1px solid ${G.danger}33`, borderRadius: 6, padding: "8px 12px", fontSize: 12, color: G.danger }}>
                ⚠ {p.highRiskCount} high-risk claim{p.highRiskCount > 1 ? "s" : ""} flagged for review
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
