import React, { useState } from "react";
import { NAV_ITEMS } from "../data/demoWorkspace";
import { NavGroup, RouteId } from "../types/navigation";
import { StatusBadge } from "./StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useUiLang, type UiLang } from "../lib/i18n";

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

const LABEL_FALLBACKS: Record<UiLang, Record<string, string>> = {
  en: {
    "executive dashboard": "Executive Dashboard",
    "ai fraud detection": "AI Fraud Detection",
    "chargeback defense": "Chargeback Defense",
    "ai response writer": "AI Response Writer",
    "seller trust score": "Seller Trust Score",
    "risk monitoring": "Risk Monitoring",
    "orders & transactions": "Orders & Transactions",
    "evidence management": "Evidence Management",
    "dispute history": "Dispute History",
    "stores & integrations": "Stores & Integrations",
    "users & sellers": "Users & Sellers",
    "plans & billing": "Plans & Billing",
    "analytics & reports": "Analytics & Reports",
    notifications: "Notifications",
    "settings & security": "Settings & Security",
    "support center": "Support Center",
  },
  fr: {
    "executive dashboard": "Tableau de bord exécutif",
    "ai fraud detection": "Détection de fraude IA",
    "chargeback defense": "Défense contre les rétrofacturations",
    "ai response writer": "Rédacteur de réponses IA",
    "seller trust score": "Score de confiance vendeur",
    "risk monitoring": "Surveillance des risques",
    "orders & transactions": "Commandes et transactions",
    "evidence management": "Gestion des preuves",
    "dispute history": "Historique des litiges",
    "stores & integrations": "Boutiques et intégrations",
    "users & sellers": "Utilisateurs et vendeurs",
    "plans & billing": "Forfaits et facturation",
    "analytics & reports": "Analyses et rapports",
    notifications: "Notifications",
    "settings & security": "Paramètres et sécurité",
    "support center": "Centre d'assistance",
  },
  es: {
    "executive dashboard": "Panel ejecutivo",
    "ai fraud detection": "Detección de fraude con IA",
    "chargeback defense": "Defensa de contracargos",
    "ai response writer": "Redactor de respuestas IA",
    "seller trust score": "Puntuación de confianza del vendedor",
    "risk monitoring": "Monitoreo de riesgos",
    "orders & transactions": "Pedidos y transacciones",
    "evidence management": "Gestión de pruebas",
    "dispute history": "Historial de disputas",
    "stores & integrations": "Tiendas e integraciones",
    "users & sellers": "Usuarios y vendedores",
    "plans & billing": "Planes y facturación",
    "analytics & reports": "Analítica e informes",
    notifications: "Notificaciones",
    "settings & security": "Configuración y seguridad",
    "support center": "Centro de soporte",
  },
};

const SIDEBAR_TEXT: Record<
  UiLang,
  {
    tagline: string;
    expandSidebar: string;
    collapseSidebar: string;
    adminGroup: string;
    adminLabel: string;
    adminTitle: string;
    freeTierSandbox: string;
    superAdminSession: string;
    standardSession: string;
    phase2Sandbox: string;
    signIn: string;
    signOut: string;
    notConnected: string;
    groups: Record<NavGroup, string>;
    routes: Partial<Record<string, string>>;
  }
> = {
  en: {
    tagline: "Zero-Trust Fintech",
    expandSidebar: "Expand sidebar",
    collapseSidebar: "Collapse sidebar",
    adminGroup: "ADMIN",
    adminLabel: "Admin",
    adminTitle: "System Admin Dashboard",
    freeTierSandbox: "Free-Tier Sandbox",
    superAdminSession: "Super Admin session",
    standardSession: "Standard session",
    phase2Sandbox: "Phase 2 UI • No live billing",
    signIn: "Sign In",
    signOut: "Sign Out",
    notConnected: "Not Connected",
    groups: {
      OVERVIEW: "OVERVIEW",
      PROTECTION: "PROTECTION",
      OPERATIONS: "OPERATIONS",
      BUSINESS: "BUSINESS",
      INSIGHTS: "INSIGHTS",
      SYSTEM: "SYSTEM",
    },
    routes: {
      overview: "Executive Dashboard",
      "executive-dashboard": "Executive Dashboard",
      fraud: "AI Fraud Detection",
      chargebacks: "Chargeback Defense",
      writer: "AI Response Writer",
      seller_score: "Seller Trust Score",
      risk: "Risk Monitoring",
      orders: "Orders & Transactions",
      evidence: "Evidence Management",
      disputes: "Dispute History",
      stores: "Stores & Integrations",
      users: "Users & Sellers",
      billing: "Plans & Billing",
      analytics: "Analytics & Reports",
      "analytics-reports": "Analytics & Reports",
      notifications: "Notifications",
      "settings-security": "Settings & Security",
      "support-center": "Support Center",
    },
  },
  fr: {
    tagline: "Fintech Zéro Confiance",
    expandSidebar: "Déplier le menu",
    collapseSidebar: "Réduire le menu",
    adminGroup: "ADMIN",
    adminLabel: "Admin",
    adminTitle: "Tableau de bord admin système",
    freeTierSandbox: "Bac à sable gratuit",
    superAdminSession: "Session Super Admin",
    standardSession: "Session standard",
    phase2Sandbox: "UI Phase 2 • Sans facturation live",
    signIn: "Connexion",
    signOut: "Déconnexion",
    notConnected: "Non connecté",
    groups: {
      OVERVIEW: "APERÇU",
      PROTECTION: "PROTECTION",
      OPERATIONS: "OPÉRATIONS",
      BUSINESS: "ACTIVITÉ",
      INSIGHTS: "ANALYSES",
      SYSTEM: "SYSTÈME",
    },
    routes: {
      overview: "Tableau de bord exécutif",
      "executive-dashboard": "Tableau de bord exécutif",
      fraud: "Détection de fraude IA",
      chargebacks: "Défense contre les rétrofacturations",
      writer: "Rédacteur de réponses IA",
      seller_score: "Score de confiance vendeur",
      risk: "Surveillance des risques",
      orders: "Commandes et transactions",
      evidence: "Gestion des preuves",
      disputes: "Historique des litiges",
      stores: "Boutiques et intégrations",
      users: "Utilisateurs et vendeurs",
      billing: "Forfaits et facturation",
      analytics: "Analyses et rapports",
      "analytics-reports": "Analyses et rapports",
      notifications: "Notifications",
      "settings-security": "Paramètres et sécurité",
      "support-center": "Centre d'assistance",
    },
  },
  es: {
    tagline: "Fintech Confianza Cero",
    expandSidebar: "Expandir barra lateral",
    collapseSidebar: "Contraer barra lateral",
    adminGroup: "ADMIN",
    adminLabel: "Admin",
    adminTitle: "Panel de administración del sistema",
    freeTierSandbox: "Entorno gratuito",
    superAdminSession: "Sesión de Super Admin",
    standardSession: "Sesión estándar",
    phase2Sandbox: "UI Fase 2 • Sin facturación en vivo",
    signIn: "Iniciar sesión",
    signOut: "Cerrar sesión",
    notConnected: "No conectado",
    groups: {
      OVERVIEW: "RESUMEN",
      PROTECTION: "PROTECCIÓN",
      OPERATIONS: "OPERACIONES",
      BUSINESS: "NEGOCIO",
      INSIGHTS: "INFORMES",
      SYSTEM: "SISTEMA",
    },
    routes: {
      overview: "Panel ejecutivo",
      "executive-dashboard": "Panel ejecutivo",
      fraud: "Detección de fraude con IA",
      chargebacks: "Defensa de contracargos",
      writer: "Redactor de respuestas IA",
      seller_score: "Puntuación de confianza del vendedor",
      risk: "Monitoreo de riesgos",
      orders: "Pedidos y transacciones",
      evidence: "Gestión de pruebas",
      disputes: "Historial de disputas",
      stores: "Tiendas e integraciones",
      users: "Usuarios y vendedores",
      billing: "Planes y facturación",
      analytics: "Analítica e informes",
      "analytics-reports": "Analítica e informes",
      notifications: "Notificaciones",
      "settings-security": "Configuración y seguridad",
      "support-center": "Centro de soporte",
    },
  },
};

export const Sidebar: React.FC<Props> = ({
  activeRoute,
  onSelect,
  collapsed,
  onToggleCollapse,
  onOpenAdmin,
  adminActive = false,
}) => {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [uiLang] = useUiLang();
  const copy = SIDEBAR_TEXT[uiLang] ?? SIDEBAR_TEXT.en;

  const getRouteLabel = (routeId: RouteId, fallback: string) =>
    copy.routes[String(routeId)] ??
    LABEL_FALLBACKS[uiLang]?.[fallback.toLowerCase()] ??
    fallback;

  const getBadgeLabel = (badge?: string) => {
    if (!badge) return undefined;
    if (badge.toLowerCase() === "not connected") return copy.notConnected;
    return badge;
  };

  const handleAuthAction = async () => {
    if (!user) {
      onSelect("executive-dashboard");
      return;
    }

    try {
      setSigningOut(true);
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <aside
      style={{
        width: collapsed ? 76 : 264,
        maxWidth: "100%",
        height: "100%",
        minHeight: "100dvh",
        flexShrink: 0,
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        padding: 14,
        gap: 16,
        boxSizing: "border-box",
        transition: "width 160ms ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              overflow: "hidden",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              background: "var(--bg-surface)",
            }}
          >
            {logoFailed ? (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #8065FF, #35C5FF)",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: 13,
                  color: "#080D1A",
                }}
              >
                BA
              </div>
            ) : (
              <img
                src="/bonobuy-logo.png"
                alt="BONOBUY AI"
                onError={() => setLogoFailed(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: "scale(1.16)",
                  mixBlendMode: "screen",
                  display: "block",
                }}
              />
            )}
          </div>
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.1 }}>BONOBUY AI</div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{copy.tagline}</div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? copy.expandSidebar : copy.collapseSidebar}
          style={{
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
            padding: "4px 8px",
            cursor: "pointer",
            fontSize: 12,
            flexShrink: 0,
          }}
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          overflowY: "auto",
          flex: 1,
          minHeight: 0,
          paddingRight: 2,
        }}
      >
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
                  {copy.groups[group]}
                </div>
              )}
              {items.map((item) => {
                const active = !adminActive && item.id === activeRoute;
                const label = getRouteLabel(item.id, item.label);
                const badgeLabel = getBadgeLabel(item.badge);
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={label}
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
                      width: "100%",
                    }}
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {collapsed ? label.slice(0, 2).toUpperCase() : label}
                    </span>
                    {!collapsed && badgeLabel && <StatusBadge label={badgeLabel} tone="warning" />}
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
                {copy.adminGroup}
              </div>
            )}
            <button
              type="button"
              title={copy.adminTitle}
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
                width: "100%",
              }}
            >
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {collapsed ? "AD" : copy.adminLabel}
              </span>
              {!collapsed && <StatusBadge label="SYS" tone="warning" />}
            </button>
          </div>
        )}
      </nav>

      <div
        style={{
          marginTop: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          flexShrink: 0,
        }}
      >
        {!collapsed && (
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 10,
              padding: 12,
              fontSize: 12,
            }}
          >
            <div
              style={{
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user?.email ?? copy.freeTierSandbox}
            </div>
            <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>
              {user
                ? onOpenAdmin
                  ? copy.superAdminSession
                  : copy.standardSession
                : copy.phase2Sandbox}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleAuthAction}
          disabled={signingOut}
          title={user ? copy.signOut : copy.signIn}
          style={{
            width: "100%",
            padding: "9px 10px",
            borderRadius: 8,
            border: user
              ? "1px solid rgba(248,113,113,0.45)"
              : "1px solid rgba(53,197,255,0.45)",
            background: user ? "rgba(248,113,113,0.12)" : "rgba(53,197,255,0.14)",
            color: user ? "#FCA5A5" : "#7DD3FC",
            cursor: signingOut ? "not-allowed" : "pointer",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {signingOut
            ? "..."
            : collapsed
              ? user
                ? "OUT"
                : "IN"
              : user
                ? copy.signOut
                : copy.signIn}
        </button>
      </div>
    </aside>
  );
};