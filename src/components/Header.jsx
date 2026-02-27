import { G, css } from "../utils/theme";

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "expenses",  label: "All Claims" },
  { id: "submit",    label: "Submit Expense" },
  { id: "profiles",  label: "Risk Profiles" },
  { id: "report",    label: "Audit Report" },
];

export default function Header({ tab, setTab }) {
  return (
    <header style={{
      background: G.surface,
      borderBottom: `1px solid ${G.border}`,
      padding: "0 2rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 60,
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "0.15em", color: G.accent, textTransform: "uppercase" }}>
        ⬡ ExpenseAudit Pro
      </div>
      <nav style={{ display: "flex", gap: 4 }}>
        {TABS.map((t) => (
          <button key={t.id} style={css.navBtn(tab === t.id)} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>
      <div style={{ fontSize: 11, color: G.muted }}>
        AUDITOR: <span style={{ color: G.accent }}>A. Finance</span>
      </div>
    </header>
  );
}
