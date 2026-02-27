import { riskColor } from "../utils/helpers";
import { G } from "../utils/theme";

export default function RiskBar({ score }) {
  const color = riskColor(score);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 6, background: G.surface2, borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${score}%`, height: "100%", background: color, borderRadius: 3, transition: "width 0.4s" }} />
      </div>
      <span style={{ fontSize: 12, color, fontWeight: 700, minWidth: 32 }}>{score}</span>
    </div>
  );
}
