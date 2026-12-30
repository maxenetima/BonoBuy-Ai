import React from "react";
import { NAV_ITEMS } from "../data/demoWorkspace";
import { NavGroup, RouteId } from "../types/navigation";
import { StatusBadge } from "./StatusBadge";

interface Props {
  activeRoute: RouteId;
  onSelect: (route: RouteId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenAdmin?: () => void;
  adminActive?: boolean;
}

const GROUPS: NavGroup[] = [
  "OVERVIEW",
  "PROTECTION",
  "OPERATIONS",
  "BUSINESS",
  "INSIGHTS",
  "SYSTEM",
];

export const Sidebar: React.FC<Props> = ({
  activeRoute,
  onSelect,
  collapsed,
  onToggleCollapse,
  onOpenAdmin,
  adminActive = false,
}) => {
  return (
    <aside
      style={{
        width: collapsed ? 76 : 264,
        flexShrink: 0,
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        padding: 14,
        gap: 16,
        transition: "width 160ms ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "linear-gradient(135deg, #8065FF, #35C5FF)",
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
              fontSize: 13,
              color: "#080D1A",
              flexShrink: 0,
            }}
          >
            BA
          </div>
          {!collapsed && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.1 }}>BONOBUY AI</div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>Zero-Trust Fintech</div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          style={{
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
            padding: "4px 8px",
            cursor: "pointer",
            fontSize: 12,
          }}
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 14, overflowY: "auto" }}>
        {GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {!collapsed && (
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "var(--text-secondary)",
                    padding: "0 8px",
                  }}
                >
                  {group}
                </div>
              )}
              {items.map((item) => {
                const active = !adminActive && item.id === activeRoute;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => onSelect(item.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: active
                        ? "1px solid rgba(128,101,255,0.5)"
                        : "1px solid transparent",
                      background: active ? "rgba(128,101,255,0.16)" : "transparent",
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 13,
                      fontWeight: active ? 600 : 500,
                    }}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {collapsed ? item.label.slice(0, 2).toUpperCase() : item.label}
                    </span>
                    {!collapsed && item.badge && <StatusBadge label={item.badge} tone="warning" />}
                  </button>
                );
              })}
            </div>
          );
        })}

        {onOpenAdmin && (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {!collapsed && (
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "var(--text-secondary)",
                  padding: "0 8px",
                }}
              >
                ADMIN
              </div>
            )}
            <button
              type="button"
              title="System Admin Dashboard"
              onClick={onOpenAdmin}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "8px 10px",
                borderRadius: 8,
                border: adminActive
                  ? "1px solid rgba(53,197,255,0.55)"
                  : "1px solid rgba(128,101,255,0.3)",
                background: adminActive ? "rgba(53,197,255,0.16)" : "rgba(128,101,255,0.08)",
                color: adminActive ? "var(--text-primary)" : "#C4B5FD",
                cursor: "pointer",
                textAlign: "left",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {collapsed ? "AD" : "Admin"}
              </span>
              {!collapsed && <StatusBadge label="SYS" tone="warning" />}
            </button>
          </div>
        )}
      </nav>

      {!collapsed && (
        <div
          style={{
            marginTop: "auto",
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 10,
            padding: 12,
            fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 600 }}>Free-Tier Sandbox</div>
          <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
            Phase 2 UI • No live billing
          </div>
        </div>
      )}
    </aside>
  );
};