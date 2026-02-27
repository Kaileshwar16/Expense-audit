import { G, css } from "../utils/theme";
import { fmt, statusFg, statusBg } from "../utils/helpers";
import RiskBar from "./RiskBar";

export default function Modal({ exp, onClose, onAction }) {
  if (!exp) return null;

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "#000a", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={onClose}
    >
      <div
        style={{ ...css.card, maxWidth: 580, width: "90%", maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1.5rem" }}>
          <div>
            <div style={{ fontSize: 11, color: G.muted, letterSpacing: "0.1em" }}>{exp.id}</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{exp.empName}</div>
            <div style={{ fontSize: 12, color: G.muted }}>{exp.dept}</div>
          </div>
          <span style={{ ...css.tag(statusFg(exp.status)), background: statusBg(exp.status) }}>
            {exp.status}
          </span>
        </div>

        {/* Details */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          {[
            ["Amount",   fmt(exp.amount)],
            ["Category", exp.category],
            ["Vendor",   exp.vendor],
            ["Date",     exp.date],
            ["Payment",  exp.paymentMode],
            ["Location", exp.location],
          ].map(([k, v]) => (
            <div key={k}>
              <div style={css.label}>{k}</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Risk */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={css.label}>Risk Score</div>
          <RiskBar score={exp.risk} />
        </div>

        {/* ML scores if available */}
        {exp.fraudProbability != null && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
            <div style={{ background: G.surface2, borderRadius: 6, padding: "0.75rem" }}>
              <div style={css.label}>Fraud Probability</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: exp.fraudProbability > 0.5 ? G.danger : G.success }}>
                {(exp.fraudProbability * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: 11, color: G.muted }}>Random Forest</div>
            </div>
            <div style={{ background: G.surface2, borderRadius: 6, padding: "0.75rem" }}>
              <div style={css.label}>Anomaly Score</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: exp.anomalyScore > 50 ? G.warning : G.success }}>
                {exp.anomalyScore}
              </div>
              <div style={{ fontSize: 11, color: G.muted }}>Isolation Forest</div>
            </div>
          </div>
        )}

        {/* Flags */}
        {exp.flags.length > 0 && (
          <div style={{ marginBottom: "1.5rem" }}>
            <div style={css.label}>Audit Flags</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
              {exp.flags.map((f) => <span key={f} style={css.tag(G.danger)}>{f}</span>)}
            </div>
          </div>
        )}

        {/* Receipt */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={css.label}>Receipt</div>
          <div style={{ ...css.tag(exp.hasReceipt ? G.success : G.warning), fontSize: 12 }}>
            {exp.hasReceipt ? "✓ Receipt Attached" : "⚠ No Receipt"}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: "1rem", borderTop: `1px solid ${G.border}` }}>
          <button style={css.btn("danger")}  onClick={() => { onAction(exp.id, "Rejected");     onClose(); }}>Reject</button>
          <button style={css.btn("ghost")}   onClick={() => { onAction(exp.id, "Needs Review"); onClose(); }}>Request Clarification</button>
          <button style={css.btn("success")} onClick={() => { onAction(exp.id, "Approved");     onClose(); }}>Approve</button>
        </div>
      </div>
    </div>
  );
}
