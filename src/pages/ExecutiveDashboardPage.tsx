import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { DEMO_KPIS } from "../data/demoWorkspace";
import { KpiCard } from "../components/KpiCard";
import { StatusBadge } from "../components/StatusBadge";
import { useUiLang, type UiLang } from "../lib/i18n";

type RangeKey = "7d" | "30d" | "90d" | "12m" | "custom";

const RANGE_KEYS: readonly RangeKey[] = ["7d", "30d", "90d", "12m", "custom"];

const DASHBOARD_COPY: Record<
  UiLang,
  {
    title: string;
    subtitle: string;
    ranges: Record<RangeKey, string>;
    winRateTitle: string;
    telemetryPending: string;
    noDataAvailable: string;
    storesLinkedTelemetry: (count: number, rangeLabel: string) => string;
    connectStoreTelemetry: (rangeLabel: string) => string;
    pendingTasksTitle: string;
    pendingTasksBody: string;
    connected: string;
    notConnected: string;
    kpiLabels: Record<string, string>;
    kpiDeltas: Record<string, string>;
  }
> = {
  fr: {
    title: "Tableau de bord exécutif",
    subtitle:
      "Un taux de gain de 80 % sur les rétrofacturations est un objectif de performance, pas une garantie. Les données ci-dessous sont marquées DEMO sauf si elles sont en direct.",
    ranges: {
      "7d": "7 j",
      "30d": "30 j",
      "90d": "90 j",
      "12m": "12 m",
      custom: "Personnalisé",
    },
    winRateTitle: "Taux de gain et volume des rétrofacturations",
    telemetryPending: "Télémétrie en attente",
    noDataAvailable: "Aucune donnée disponible",
    storesLinkedTelemetry: (count, rangeLabel) =>
      `${count} boutique(s) liée(s). La télémétrie historique s'affichera une fois la synchronisation des commandes/litiges active (${rangeLabel}).`,
    connectStoreTelemetry: (rangeLabel) =>
      `Connectez une boutique pour démarrer la synchronisation télémétrique (${rangeLabel}).`,
    pendingTasksTitle: "Tâches et échéances en attente",
    pendingTasksBody:
      "Connectez une boutique pour afficher les délais de réponse bancaires vérifiés.",
    connected: "Connecté",
    notConnected: "Non connecté",
    kpiLabels: {
      "total transactions": "Transactions totales",
      "total chargebacks": "Rétrofacturations totales",
      "chargebacks won": "Rétrofacturations gagnées",
      "chargebacks lost": "Rétrofacturations perdues",
      "pending disputes": "Litiges en attente",
      "fraud alerts": "Alertes de fraude",
      "active stores": "Boutiques actives",
      "platform revenue": "Revenus de la plateforme",
    },
    kpiDeltas: {
      "demo fixture": "Données démo",
      "verified outcomes": "Résultats vérifiés",
      "evidence check": "Vérification preuves",
      "review required": "Révision requise",
      "not connected": "Non connecté",
      "no live billing": "Aucune facturation live",
    },
  },
  en: {
    title: "Executive Dashboard",
    subtitle:
      "80% chargeback win rate is a performance target, not a guarantee. Fixtures below are labeled DEMO unless live.",
    ranges: {
      "7d": "7d",
      "30d": "30d",
      "90d": "90d",
      "12m": "12m",
      custom: "Custom",
    },
    winRateTitle: "Chargeback Win Rate & Volume",
    telemetryPending: "Telemetry Pending",
    noDataAvailable: "No Data Available",
    storesLinkedTelemetry: (count, rangeLabel) =>
      `${count} store(s) linked. Historical win-rate telemetry will render once order/dispute sync is active (${rangeLabel}).`,
    connectStoreTelemetry: (rangeLabel) =>
      `Connect a store to start telemetry sync (${rangeLabel}).`,
    pendingTasksTitle: "Pending Tasks & Deadlines",
    pendingTasksBody:
      "Connect a storefront to populate verified bank response deadlines.",
    connected: "Connected",
    notConnected: "Not Connected",
    kpiLabels: {
      "total transactions": "Total Transactions",
      "total chargebacks": "Total Chargebacks",
      "chargebacks won": "Chargebacks Won",
      "chargebacks lost": "Chargebacks Lost",
      "pending disputes": "Pending Disputes",
      "fraud alerts": "Fraud Alerts",
      "active stores": "Active Stores",
      "platform revenue": "Platform Revenue",
    },
    kpiDeltas: {
      "demo fixture": "DEMO fixture",
      "verified outcomes": "Verified outcomes",
      "evidence check": "Evidence check",
      "review required": "Review required",
      "not connected": "Not Connected",
      "no live billing": "No live billing",
    },
  },
  es: {
    title: "Panel ejecutivo",
    subtitle:
      "Una tasa de éxito del 80 % en contracargos es un objetivo de rendimiento, no una garantía. Los datos siguientes están marcados como DEMO salvo que estén en vivo.",
    ranges: {
      "7d": "7 d",
      "30d": "30 d",
      "90d": "90 d",
      "12m": "12 m",
      custom: "Personalizado",
    },
    winRateTitle: "Tasa de éxito y volumen de contracargos",
    telemetryPending: "Telemetría pendiente",
    noDataAvailable: "Sin datos disponibles",
    storesLinkedTelemetry: (count, rangeLabel) =>
      `${count} tienda(s) vinculada(s). La telemetría histórica se mostrará cuando la sincronización de pedidos/disputas esté activa (${rangeLabel}).`,
    connectStoreTelemetry: (rangeLabel) =>
      `Conecta una tienda para iniciar la sincronización de telemetría (${rangeLabel}).`,
    pendingTasksTitle: "Tareas y plazos pendientes",
    pendingTasksBody:
      "Conecta una tienda para mostrar los plazos bancarios verificados.",
    connected: "Conectado",
    notConnected: "No conectado",
    kpiLabels: {
      "total transactions": "Transacciones totales",
      "total chargebacks": "Contracargos totales",
      "chargebacks won": "Contracargos ganados",
      "chargebacks lost": "Contracargos perdidos",
      "pending disputes": "Disputas pendientes",
      "fraud alerts": "Alertas de fraude",
      "active stores": "Tiendas activas",
      "platform revenue": "Ingresos de la plataforma",
    },
    kpiDeltas: {
      "demo fixture": "Datos demo",
      "verified outcomes": "Resultados verificados",
      "evidence check": "Revisión de pruebas",
      "review required": "Revisión requerida",
      "not connected": "No conectado",
      "no live billing": "Sin facturación en vivo",
    },
  },
};

export const ExecutiveDashboardPage: React.FC = () => {
  const [lang] = useUiLang();
  const copy = DASHBOARD_COPY[lang] ?? DASHBOARD_COPY.fr;

  const [range, setRange] = useState<RangeKey>("30d");
  const [connectedStoresCount, setConnectedStoresCount] = useState<number>(0);

  useEffect(() => {
    let active = true;

    const loadStoreCount = async () => {
      if (!supabase) return;
      const { count, error } = await supabase
        .from("store_connections")
        .select("id", { count: "exact", head: true });

      if (!active || error) return;
      setConnectedStoresCount(count ?? 0);
    };

    loadStoreCount();

    const onStoreConnected = () => {
      loadStoreCount();
    };

    window.addEventListener("bonobuy:store-connected", onStoreConnected);
    return () => {
      active = false;
      window.removeEventListener("bonobuy:store-connected", onStoreConnected);
    };
  }, []);

  const kpis = useMemo(() => {
    return DEMO_KPIS.map((kpi) => {
      const rawLabel = kpi.label || "";
      const normLabel = rawLabel.toLowerCase();
      const translatedLabel = copy.kpiLabels[normLabel] ?? rawLabel;

      const rawDelta = typeof kpi.delta === "string" ? kpi.delta : "";
      const normDelta = rawDelta.toLowerCase();
      const translatedDelta = copy.kpiDeltas[normDelta] ?? rawDelta;

      if (!normLabel.includes("store")) {
        return {
          ...kpi,
          label: translatedLabel,
          delta: translatedDelta,
        };
      }

      const hasStores = connectedStoresCount > 0;
      return {
        ...kpi,
        label: translatedLabel,
        value: String(connectedStoresCount),
        delta: hasStores ? copy.connected : copy.notConnected,
        badge: hasStores ? "LIVE" : "DEMO",
        status: hasStores ? copy.connected : copy.notConnected,
      };
    });
  }, [connectedStoresCount, copy]);

  const activeRangeLabel = copy.ranges[range];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{copy.title}</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
            {copy.subtitle}
          </p>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {RANGE_KEYS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: "1px solid var(--border-subtle)",
                background: range === r ? "#8065FF" : "var(--bg-card)",
                color: range === r ? "#080D1A" : "var(--text-primary)",
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {copy.ranges[r]}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
        }}
      >
        {kpis.map((kpi, idx) => (
          <KpiCard key={`${kpi.label}-${idx}`} {...kpi} />
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 16,
        }}
      >
        <section
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            padding: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: 15 }}>{copy.winRateTitle}</h2>
            <StatusBadge
              label={connectedStoresCount > 0 ? copy.telemetryPending : copy.noDataAvailable}
              tone="neutral"
            />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 10 }}>
            {connectedStoresCount > 0
              ? copy.storesLinkedTelemetry(connectedStoresCount, activeRangeLabel)
              : copy.connectStoreTelemetry(activeRangeLabel)}
          </p>
        </section>

        <section
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            padding: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: 15 }}>{copy.pendingTasksTitle}</h2>
            <StatusBadge label="DEMO" tone="accent" />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 10 }}>
            {copy.pendingTasksBody}
          </p>
        </section>
      </div>
    </div>
  );
};