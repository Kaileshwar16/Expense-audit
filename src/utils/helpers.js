export const fmt = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export const riskColor = (r) =>
  r < 30 ? "#22c55e" : r < 65 ? "#f59e0b" : "#ef4444";

export const statusBg = (s) =>
  s === "Approved"     ? "#14532d" :
  s === "Needs Review" ? "#451a03" :
  "#450a0a";

export const statusFg = (s) =>
  s === "Approved"     ? "#4ade80" :
  s === "Needs Review" ? "#fb923c" :
  "#f87171";
