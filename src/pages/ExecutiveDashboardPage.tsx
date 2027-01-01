import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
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
    liveBadge: string;
    pendingBadge: string;
    kpiLabels: {
      totalTransactions: string;
      totalChargebacks: string;
      chargebacksWon: string;
      chargebacksLost: string;
      pendingDisputes: string;
      fraudAlerts: string;
      activeStores: string;
      platformRevenue: string;
    };
    kpiDeltas: {
      noData: string;
      verifiedOutcomes: string;
      evidenceCheck: string;
      reviewRequired: string;
      noLiveBilling: string;
    };
  }
> = {
  fr: {
    title: "Tableau de bord exécutif",
    subtitle:
      "Un taux de gain de 80 % sur les rétrofacturations est un objectif de performance, pas une garantie. Les indicateurs affichent vos données en direct.",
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
    liveBadge: "LIVE",
    pendingBadge: "EN ATTENTE",
    kpiLabels: {
      totalTransactions: "Transactions totales",
      totalChargebacks: "Rétrofacturations totales",
      chargebacksWon: "Rétrofacturations gagnées",
      chargebacksLost: "Rétrofacturations perdues",
      pendingDisputes: "Litiges en attente",
      fraudAlerts: "Alertes de fraude",
      activeStores: "Boutiques actives",
      platformRevenue: "Revenus de la plateforme",
    },
    kpiDeltas: {
      noData: "Aucune donnée",
      verifiedOutcomes: "Résultats vérifiés",
      evidenceCheck: "Vérification preuves",
      reviewRequired: "Révision requise",
      noLiveBilling: "Aucune facturation live",
    },
  },
  en: {
    title: "Executive Dashboard",
    subtitle:
      "80% chargeback win rate is a performance target, not a guarantee. Metrics reflect your live workspace data.",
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
    liveBadge: "LIVE",
    pendingBadge: "PENDING",
    kpiLabels: {
      totalTransactions: "Total Transactions",
      totalChargebacks: "Total Chargebacks",
      chargebacksWon: "Chargebacks Won",
      chargebacksLost: "Chargebacks Lost",
      pendingDisputes: "Pending Disputes",
      fraudAlerts: "Fraud Alerts",
      activeStores: "Active Stores",
      platformRevenue: "Platform Revenue",
    },
    kpiDeltas: {
      noData: "No data yet",
      verifiedOutcomes: "Verified outcomes",
      evidenceCheck: "Evidence check",
      reviewRequired: "Review required",
      noLiveBilling: "No live billing",
    },
  },
  es: {
    title: "Panel ejecutivo",
    subtitle:
      "Una tasa de éxito del 80 % en contracargos es un objetivo de rendimiento, no una garantía. Los indicadores reflejan los datos reales de tu espacio.",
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
    liveBadge: "LIVE",
    pendingBadge: "PENDIENTE",
    kpiLabels: {
      totalTransactions: "Transacciones totales",
      totalChargebacks: "Contracargos totales",
      chargebacksWon: "Contracargos ganados",
      chargebacksLost: "Contracargos perdidos",
      pendingDisputes: "Disputas pendientes",
      fraudAlerts: "Alertas de fraude",
      activeStores: "Tiendas activas",
      platformRevenue: "Ingresos de la plataforma",
    },
    kpiDeltas: {
      noData: "Sin datos",
      verifiedOutcomes: "Resultados verificados",
      evidenceCheck: "Revisión de pruebas",
      reviewRequired: "Revisión requerida",
      noLiveBilling: "Sin facturación en vivo",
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
    const hasStores = connectedStoresCount > 0;

    return [
      {
        label: copy.kpiLabels.totalTransactions,
        value: "0",
        delta: copy.kpiDeltas.noData,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
      {
        label: copy.kpiLabels.totalChargebacks,
        value: "0",
        delta: copy.kpiDeltas.noData,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
      {
        label: copy.kpiLabels.chargebacksWon,
        value: "0",
        delta: copy.kpiDeltas.verifiedOutcomes,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
      {
        label: copy.kpiLabels.chargebacksLost,
        value: "0",
        delta: copy.kpiDeltas.verifiedOutcomes,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
      {
        label: copy.kpiLabels.pendingDisputes,
        value: "0",
        delta: copy.kpiDeltas.evidenceCheck,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
      {
        label: copy.kpiLabels.fraudAlerts,
        value: "0",
        delta: copy.kpiDeltas.reviewRequired,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
      {
        label: copy.kpiLabels.activeStores,
        value: String(connectedStoresCount),
        delta: hasStores ? copy.connected : copy.notConnected,
        badge: hasStores ? copy.liveBadge : copy.pendingBadge,
        status: hasStores ? copy.connected : copy.notConnected,
        tone: hasStores ? ("success" as const) : ("neutral" as const),
      },
      {
        label: copy.kpiLabels.platformRevenue,
        value: "$0.00",
        delta: copy.kpiDeltas.noLiveBilling,
        badge: copy.pendingBadge,
        tone: "neutral" as const,
      },
    ];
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
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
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
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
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
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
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
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <h2 style={{ margin: 0, fontSize: 15 }}>{copy.pendingTasksTitle}</h2>
            <StatusBadge
              label={connectedStoresCount > 0 ? copy.telemetryPending : copy.noDataAvailable}
              tone="neutral"
            />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 10 }}>
            {copy.pendingTasksBody}
          </p>
        </section>
      </div>
    </div>
  );
};