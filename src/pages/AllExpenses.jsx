import { useState } from "react";
import { G, css } from "../utils/theme";
import { fmt, statusFg, statusBg } from "../utils/helpers";
import RiskBar from "../components/RiskBar";

export default function AllExpenses({ expenses, onSelect }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = expenses.filter((e) => {
    const matchStatus = filter === "All" || e.status === filter;
    const matchSearch = !search ||
      e.empName.toLowerCase().includes(search.toLowerCase()) ||
      e.id.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.05em" }}>ALL EXPENSE CLAIMS</div>
          <div style={{ fontSize: 12, color: G.muted }}>{filtered.length} of {expenses.length} records</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <input
            style={{ ...css.input, width: 240 }}
            placeholder="Search employee, ID, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {["All","High Risk","Needs Review","Approved"].map((f) => (
            <button key={f} style={css.navBtn(filter === f)} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div style={css.card}>
        <table style={css.table}>
          <thead>
            <tr>{["ID","Employee","Dept","Category","Amount","Vendor","Date","Flags","Risk","Status"].map((h) => <th key={h} style={css.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map((exp) => (
              <tr key={exp.id} style={{ cursor: "pointer" }} onClick={() => onSelect(exp)}
                onMouseEnter={(e) => (e.currentTarget.style.background = G.surface2)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                <td style={{ ...css.td, color: G.accent, fontWeight: 700, fontSize: 12 }}>{exp.id}</td>
                <td style={css.td}><div style={{ fontWeight: 600, fontSize: 13 }}>{exp.empName}</div></td>
                <td style={{ ...css.td, color: G.muted, fontSize: 12 }}>{exp.dept}</td>
                <td style={css.td}>{exp.category}</td>
                <td style={{ ...css.td, fontWeight: 700 }}>{fmt(exp.amount)}</td>
                <td style={{ ...css.td, fontSize: 12 }}>{exp.vendor}</td>
                <td style={{ ...css.td, fontSize: 12, color: G.muted }}>{exp.date}</td>
                <td style={css.td}>
                  {exp.flags.length > 0
                    ? <span style={css.tag(G.danger)}>{exp.flags.length} flag{exp.flags.length > 1 ? "s" : ""}</span>
                    : <span style={{ color: G.muted, fontSize: 11 }}>Clean</span>}
                </td>
                <td style={{ ...css.td, minWidth: 110 }}><RiskBar score={exp.risk} /></td>
                <td style={css.td}><span style={{ ...css.tag(statusFg(exp.status)), background: statusBg(exp.status) }}>{exp.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
