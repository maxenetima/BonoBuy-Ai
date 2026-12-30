import React from "react";
import { StatusBadge } from "./StatusBadge";

interface Props {
  label: string;
  value: string;
  delta: string;
  tone: "neutral" | "success" | "warning" | "danger";
}

export const KpiCard: React.FC<Props> = ({ label, value, delta, tone }) => (
  <div
    style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border-subtle)",
      borderRadius: "var(--radius-md)",
      padding: 16,
      display: "flex",
      flexDirection: "column",
      gap: 10,
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
      <StatusBadge label="DEMO" tone="accent" />
    </div>
    <div className="tabular" style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
      {value}
    </div>
    <StatusBadge label={delta} tone={tone} />
  </div>
);
