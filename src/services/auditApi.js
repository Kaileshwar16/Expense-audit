/**
 * src/services/auditApi.js
 * Calls the Python ML backend for real fraud detection.
 * Vite proxies /api → http://localhost:5000 (configured in vite.config.js)
 */

const BASE = "/api/audit";

// ── Single expense ────────────────────────────────────────────────────────────
export async function predictExpense(expense) {
  const res = await fetch(`${BASE}/predict`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(expense),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.result;
}

// ── Batch ─────────────────────────────────────────────────────────────────────
export async function predictBatch(expenses) {
  const res = await fetch(`${BASE}/predict-batch`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ expenses }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.results;
}

// ── Employee profile ──────────────────────────────────────────────────────────
export async function getEmployeeProfile(employeeId, scoredExpenses) {
  const res = await fetch(`${BASE}/employee-profile`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ employee_id: employeeId, scored_expenses: scoredExpenses }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.profile;
}

// ── Health check ──────────────────────────────────────────────────────────────
export async function checkHealth() {
  const res = await fetch(`${BASE}/health`);
  return res.json();
}
