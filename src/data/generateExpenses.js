import { EMPLOYEES, POLICY_LIMITS, VENDORS, LOCATIONS } from "./mockData";

export function generateExpenses() {
  const expenses = [];
  const now      = new Date(2025, 6, 15);
  const categories = Object.keys(POLICY_LIMITS);

  EMPLOYEES.forEach((emp) => {
    const count = 8 + Math.floor(Math.random() * 10);

    for (let i = 0; i < count; i++) {
      const cat   = categories[Math.floor(Math.random() * categories.length)];
      const limit = POLICY_LIMITS[cat];

      const isFraud = emp.id === "E002" && Math.random() > 0.4;
      const isOver  = isFraud || Math.random() > 0.8;
      const amount  = isOver
        ? limit * (1.1 + Math.random() * 0.8)
        : limit * (0.2 + Math.random() * 0.7);

      const daysAgo  = Math.floor(Math.random() * 60);
      const date     = new Date(now);
      date.setDate(date.getDate() - daysAgo);
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;

      const flags = [];
      if (amount > limit)                          flags.push("Exceeds Policy Limit");
      if (isWeekend && cat !== "Hotel")            flags.push("Weekend Claim");
      if (Math.random() > 0.85)                    flags.push("Receipt Mismatch");
      if (isFraud && Math.random() > 0.5)          flags.push("Duplicate Claim");
      if (emp.id === "E002" && i > 12)             flags.push("Unusually Frequent");

      const risk =
        flags.length === 0 ? Math.random() * 25 :
        flags.length === 1 ? 20 + Math.random() * 25 :
        flags.length === 2 ? 45 + Math.random() * 25 :
        70 + Math.random() * 30;

      const status =
        risk < 30  ? "Approved" :
        risk < 65  ? "Needs Review" :
        "High Risk";

      expenses.push({
        id:          `EXP-${String(expenses.length + 1).padStart(4, "0")}`,
        empId:       emp.id,
        empName:     emp.name,
        dept:        emp.dept,
        category:    cat,
        amount:      Math.round(amount),
        vendor:      VENDORS[Math.floor(Math.random() * VENDORS.length)],
        date:        date.toISOString().split("T")[0],
        paymentMode: ["Credit Card","UPI","Cash"][Math.floor(Math.random() * 3)],
        location:    LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)],
        flags,
        risk:        Math.round(risk),
        status,
        hasReceipt:  Math.random() > 0.15,
        // ML fields default to null until scored by backend
        fraudProbability: null,
        anomalyScore:     null,
      });
    }
  });

  return expenses.sort((a, b) => b.risk - a.risk);
}
