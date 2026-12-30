import React from "react";
import { StatusBadge } from "../../components/StatusBadge";

interface Props {
  title: string;
  phase: number;
  description: string;
  statusLabel?: string;
  children?: React.ReactNode;
}

export const ModuleShell: React.FC<Props> = ({
  title,
  phase,
  description,
  statusLabel = "Not Connected",
  children,
}) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 10,
      }}
    >
      <div>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{title}</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
          {description}
        </p>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <StatusBadge label={`Phase ${phase}`} tone="accent" />
        <StatusBadge
          label={statusLabel}
          tone={statusLabel === "Connected" ? "success" : "warning"}
        />
      </div>
    </div>
    {children ?? (
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12,
          padding: 20,
          color: "var(--text-secondary)",
          fontSize: 13,
        }}
      >
        No Data Available
      </div>
    )}
  </div>
);