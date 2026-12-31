import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { NAV_ITEMS } from "../data/demoWorkspace";
import { RouteId } from "../types/navigation";
import { StatusBadge } from "./StatusBadge";
import { useUiLang, type UiLang } from "../lib/i18n";

interface Props {
  activeRoute: RouteId;
  onSelectRoute: (route: RouteId) => void;
  lang?: "EN" | "ES" | "FR";
  onChangeLang?: (lang: "EN" | "ES" | "FR") => void;
}

const LOCALE_MAP: Record<UiLang, string> = {
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
};

const TOPBAR_TEXT: Record<
  UiLang,
  {
    overviewGroup: string;
    protectionGroup: string;
    operationsGroup: string;
    businessGroup: string;
    insightsGroup: string;
    systemGroup: string;
    executiveDashboard: string;
    tagline: string;
    notConnected: string;
    connected: string;
    searchPlaceholder: string;
    responseLanguage: string;
    routes: Partial<Record<string, string>>;
    labelFallbacks: Record<string, string>;
  }
> = {
  en: {
    overviewGroup: "OVERVIEW",
    protectionGroup: "PROTECTION",
    operationsGroup: "OPERATIONS",
    businessGroup: "BUSINESS",
    insightsGroup: "INSIGHTS",
    systemGroup: "SYSTEM",
    executiveDashboard: "Executive Dashboard",
    tagline: "Be ready when chargebacks strike.",
    notConnected: "Not Connected",
    connected: "Connected",
    searchPlaceholder: "Global search modules...",
    responseLanguage: "Response language",
    routes: {
      overview: "Executive Dashboard",
      "executive-dashboard": "Executive Dashboard",
      executive: "Executive Dashboard",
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
    labelFallbacks: {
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
  },
  fr: {
    overviewGroup: "APERÇU",
    protectionGroup: "PROTECTION",
    operationsGroup: "OPÉRATIONS",
    businessGroup: "ACTIVITÉ",
    insightsGroup: "ANALYSES",
    systemGroup: "SYSTÈME",
    executiveDashboard: "Tableau de bord exécutif",
    tagline: "Soyez prêt lorsque les rétrofacturations frappent.",
    notConnected: "Non connecté",
    connected: "Connecté",
    searchPlaceholder: "Recherche globale de modules...",
    responseLanguage: "Langue de réponse",
    routes: {
      overview: "Tableau de bord exécutif",
      "executive-dashboard": "Tableau de bord exécutif",
      executive: "Tableau de bord exécutif",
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
    labelFallbacks: {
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
  },
  es: {
    overviewGroup: "RESUMEN",
    protectionGroup: "PROTECCIÓN",
    operationsGroup: "OPERACIONES",
    businessGroup: "NEGOCIO",
    insightsGroup: "INFORMES",
    systemGroup: "SISTEMA",
    executiveDashboard: "Panel ejecutivo",
    tagline: "Esté listo cuando lleguen los contracargos.",
    notConnected: "No conectado",
    connected: "Conectado",
    searchPlaceholder: "Buscar módulos...",
    responseLanguage: "Idioma de respuesta",
    routes: {
      overview: "Panel ejecutivo",
      "executive-dashboard": "Panel ejecutivo",
      executive: "Panel ejecutivo",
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
    labelFallbacks: {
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
  },
};

export const TopBar: React.FC<Props> = ({
  activeRoute,
  onSelectRoute,
  lang,
  onChangeLang,
}) => {
  const [uiLang, setUiLang] = useUiLang();
  const activeLang: UiLang = lang ? (lang.toLowerCase() as UiLang) : uiLang;
  const copy = TOPBAR_TEXT[activeLang] ?? TOPBAR_TEXT.en;

  const [query, setQuery] = useState("");
  const [connectedCount, setConnectedCount] = useState<number>(0);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (lang && lang.toLowerCase() !== uiLang) {
      setUiLang(lang.toLowerCase() as UiLang);
    }
  }, [lang, uiLang, setUiLang]);

  useEffect(() => {
    let active = true;
    const refreshCount = async () => {
      if (!supabase) return;
      const { count } = await supabase
        .from("store_connections")
        .select("id", { count: "exact", head: true });
      if (active) setConnectedCount(count ?? 0);
    };
    refreshCount();
    const onConnected = () => {
      refreshCount();
    };
    window.addEventListener("bonobuy:store-connected", onConnected);
    return () => {
      active = false;
      window.removeEventListener("bonobuy:store-connected", onConnected);
    };
  }, []);

  const getGroupLabel = (group?: string) => {
    if (!group) return copy.overviewGroup;
    switch (group.toUpperCase()) {
      case "OVERVIEW":
        return copy.overviewGroup;
      case "PROTECTION":
        return copy.protectionGroup;
      case "OPERATIONS":
        return copy.operationsGroup;
      case "BUSINESS":
        return copy.businessGroup;
      case "INSIGHTS":
        return copy.insightsGroup;
      case "SYSTEM":
        return copy.systemGroup;
      default:
        return group;
    }
  };

  const getRouteLabel = (routeId: RouteId, fallback: string) =>
    copy.routes[String(routeId)] ??
    copy.labelFallbacks[fallback.toLowerCase()] ??
    fallback;

  const current = NAV_ITEMS.find((n) => n.id === activeRoute);
  const currentGroupLabel = getGroupLabel(current?.group);
  const currentRouteLabel = current
    ? getRouteLabel(current.id, current.label)
    : copy.executiveDashboard;

  const suggestions = query.trim()
    ? NAV_ITEMS.filter((n) => {
        const q = query.toLowerCase();
        const translated = getRouteLabel(n.id, n.label).toLowerCase();
        return n.label.toLowerCase().includes(q) || translated.includes(q);
      }).slice(0, 5)
    : [];

  const handleSelectLang = (nextUpper: "EN" | "ES" | "FR") => {
    const nextLower = nextUpper.toLowerCase() as UiLang;
    setUiLang(nextLower);
    onChangeLang?.(nextUpper);
  };

  const badgeLabel =
    connectedCount > 0
      ? `${connectedCount} ${copy.connected}`
      : copy.notConnected;

  const formattedClock = now.toLocaleTimeString(LOCALE_MAP[activeLang], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const formattedDate = now.toLocaleDateString(LOCALE_MAP[activeLang], {
    day: "2-digit",
    month: "short",
  });

  return (
    <header
      style={{
        minHeight: 64,
        background: "var(--bg-surface)",
        borderBottom: "1px solid var(--border-subtle)",
        padding: "10px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            {currentGroupLabel}
          </span>
          <span style={{ color: "var(--text-secondary)" }}>/</span>
          <strong style={{ fontSize: 14 }}>{currentRouteLabel}</strong>
          <StatusBadge
            label={badgeLabel}
            tone={connectedCount > 0 ? "success" : "warning"}
          />
        </div>
        <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
          {copy.tagline}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
        <div
          title={now.toLocaleString(LOCALE_MAP[activeLang])}
          style={{
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
            padding: "6px 10px",
            fontSize: 12,
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "var(--text-secondary)", marginRight: 6 }}>{formattedDate}</span>
          <strong>{formattedClock}</strong>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.searchPlaceholder}
          style={{
            width: 220,
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
            padding: "7px 10px",
            fontSize: 13,
          }}
        />
        {suggestions.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: 40,
              left: 0,
              width: 220,
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 8,
              zIndex: 20,
              overflow: "hidden",
            }}
          >
            {suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onSelectRoute(s.id);
                  setQuery("");
                }}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "8px 10px",
                  background: "transparent",
                  color: "var(--text-primary)",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                }}
              >
                {getRouteLabel(s.id, s.label)}
              </button>
            ))}
          </div>
        )}

        <select
          aria-label={copy.responseLanguage}
          value={activeLang.toUpperCase() as "EN" | "ES" | "FR"}
          onChange={(e) => handleSelectLang(e.target.value as "EN" | "ES" | "FR")}
          style={{
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 8,
            padding: "7px 8px",
            fontSize: 12,
          }}
        >
          <option value="EN">EN</option>
          <option value="ES">ES</option>
          <option value="FR">FR</option>
        </select>
      </div>
    </header>
  );
};