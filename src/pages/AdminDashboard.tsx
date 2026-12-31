import React, { useState } from "react";

interface AdminStats {
  tenantsCount: number;
  membersCount: number;
  storesCount: number;
  quotaExceededCount: number;
}

type AdminTab = "overview" | "tenants" | "members" | "stores" | "security";

interface AdminDashboardProps {
  stats?: AdminStats;
  onRefresh?: () => Promise<void> | void;
  onBackToWorkspace?: () => void;
  childrenByTab?: Partial<Record<AdminTab, React.ReactNode>>;
}

const TABS: { id: AdminTab; label: string; countKey?: keyof AdminStats }[] = [
  { id: "overview", label: "Vue globale" },
  { id: "tenants", label: "Tenants", countKey: "tenantsCount" },
  { id: "members", label: "Membres", countKey: "membersCount" },
  { id: "stores", label: "Boutiques", countKey: "storesCount" },
  { id: "security", label: "Sécurité & Audit" },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  stats = {
    tenantsCount: 7,
    membersCount: 7,
    storesCount: 4,
    quotaExceededCount: 0,
  },
  onRefresh,
  onBackToWorkspace,
  childrenByTab,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    try {
      setRefreshing(true);
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const kpis = [
    {
      label: "Tenants",
      value: stats.tenantsCount,
      meta: "Comptes organisations",
      tone: "#8065FF",
    },
    {
      label: "Membres",
      value: stats.membersCount,
      meta: "Accès & rôles actifs",
      tone: "#35C5FF",
    },
    {
      label: "Boutiques",
      value: stats.storesCount,
      meta: "Connexions synchronisées",
      tone: "#22C55E",
    },
    {
      label: "Dépassements quota",
      value: stats.quotaExceededCount,
      meta: stats.quotaExceededCount === 0 ? "Aucune alerte" : "Action requise",
      tone: stats.quotaExceededCount === 0 ? "#10B981" : "#F59E0B",
    },
  ];

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        maxWidth: 1320,
      }}
    >
      {/* En-tête professionnel */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 14,
          padding: "20px 24px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>ADMINISTRATION</span>
            <span style={{ color: "var(--text-secondary)" }}>/</span>
            <span style={{ color: "#7DD3FC", fontWeight: 600 }}>Centre de contrôle système</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Centre de contrôle système — BonoBuy-Ai
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
            Tenants, plans, rôles membres, boutiques connectées et journal d&apos;audit.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {onBackToWorkspace && (
            <button
              type="button"
              onClick={onBackToWorkspace}
              style={{
                padding: "9px 14px",
                borderRadius: 9,
                border: "1px solid var(--border-subtle)",
                background: "transparent",
                color: "var(--text-primary)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Retour au workspace
            </button>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              padding: "9px 14px",
              borderRadius: 9,
              border: "1px solid rgba(128,101,255,0.45)",
              background: "rgba(128,101,255,0.16)",
              color: "var(--text-primary)",
              fontSize: 13,
              fontWeight: 600,
              cursor: refreshing ? "not-allowed" : "pointer",
              opacity: refreshing ? 0.7 : 1,
            }}
          >
            {refreshing ? "Actualisation..." : "Actualiser tout"}
          </button>
        </div>
      </div>

      {/* Navigation par onglets */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          borderBottom: "1px solid var(--border-subtle)",
          paddingBottom: 12,
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = tab.countKey ? stats[tab.countKey] : undefined;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 14px",
                borderRadius: 9,
                border: isActive
                  ? "1px solid rgba(53,197,255,0.5)"
                  : "1px solid var(--border-subtle)",
                background: isActive ? "rgba(53,197,255,0.14)" : "var(--bg-card)",
                color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                cursor: "pointer",
              }}
            >
              <span>{tab.label}</span>
              {typeof count === "number" && (
                <span
                  style={{
                    fontSize: 11,
                    padding: "2px 7px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.08)",
                    color: "var(--text-primary)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Contenu actif */}
      {activeTab === "overview" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-subtle)",
                  borderTop: `3px solid ${kpi.tone}`,
                  borderRadius: 12,
                  padding: 18,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 600 }}>
                  {kpi.label}
                </span>
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {kpi.value}
                </span>
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{kpi.meta}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 14,
            }}
          >
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 12,
                padding: 18,
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
                État de gouvernance
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                Contrôle d&apos;accès basé sur <code>tenant_members</code> actif. Aucun dépassement
                de quota détecté sur les boutiques connectées.
              </p>
            </div>

            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 12,
                padding: 18,
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
                Journal d&apos;audit récent
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                Utilisez l&apos;onglet <strong>Sécurité &amp; Audit</strong> pour inspecter les
                connexions, changements de rôles et actions administrateur.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            padding: 20,
          }}
        >
          {childrenByTab?.[activeTab] ?? (
            <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>
              Vue détaillée « {TABS.find((t) => t.id === activeTab)?.label} » prête à être branchée.
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;