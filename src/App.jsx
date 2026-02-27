import { useState, useCallback } from "react";
import { G } from "./utils/theme";
import { generateExpenses } from "./data/generateExpenses";

import Header          from "./components/Header";
import Modal           from "./components/Modal";
import Dashboard       from "./pages/Dashboard";
import AllExpenses     from "./pages/AllExpenses";
import SubmitExpense   from "./pages/SubmitExpense";
import EmployeeProfiles from "./pages/EmployeeProfiles";
import Report          from "./pages/Report";

const INITIAL_EXPENSES = generateExpenses();

export default function App() {
  const [tab,         setTab]         = useState("dashboard");
  const [expenses,    setExpenses]    = useState(INITIAL_EXPENSES);
  const [selectedExp, setSelectedExp] = useState(null);

  const handleAction = useCallback((id, newStatus) => {
    setExpenses((prev) => prev.map((e) => e.id === id ? { ...e, status: newStatus } : e));
  }, []);

  const handleSubmit = useCallback((newExp) => {
    setExpenses((prev) => [newExp, ...prev]);
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: G.bg,
      color: G.text,
      fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #18181b; }
        ::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 3px; }
        select option { background: #27272a; }
        @media print { header, button { display: none !important; } }
      `}</style>

      <Header tab={tab} setTab={setTab} />

      <main style={{ flex: 1, padding: "2rem", maxWidth: 1400, margin: "0 auto", width: "100%" }}>
        {tab === "dashboard" && <Dashboard       expenses={expenses} onSelect={setSelectedExp} />}
        {tab === "expenses"  && <AllExpenses     expenses={expenses} onSelect={setSelectedExp} />}
        {tab === "submit"    && <SubmitExpense   onSubmit={handleSubmit} />}
        {tab === "profiles"  && <EmployeeProfiles expenses={expenses} />}
        {tab === "report"    && <Report          expenses={expenses} />}
      </main>

      <Modal exp={selectedExp} onClose={() => setSelectedExp(null)} onAction={handleAction} />
    </div>
  );
}
