import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { DEMO_KPIS } from "../data/demoWorkspace";
import { KpiCard } from "../components/KpiCard";
import { StatusBadge } from "../components/StatusBadge";

const RANGES = ["7 jou", "30 jou", "90 jou", "12 mwa", "Custom"] as const;

export const ExecutiveDashboardPage: React.FC = () => {
  const [range, setRange] = useState<(typeof RANGES)[number]>("30 jou");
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
      const label = (kpi.label || "").toLowerCase();
      if (!label.includes("store")) return kpi;

      const hasStores = connectedStoresCount > 0;
      return {
        ...kpi,
        value: String(connectedStoresCount),
        badge: hasStores ? "LIVE" : "DEMO",
        status: hasStores ? "Connected" : "Not Connected",
      };
    });
  }, [connectedStoresCount]);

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
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Executive Dashboard</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
            80% chargeback win rate is a performance target, not a guarantee. Fixtures below are labeled DEMO unless live.
          </p>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {RANGES.map((r) => (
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
              {r}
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
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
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
            <h2 style={{ margin: 0, fontSize: 15 }}>Chargeback Win Rate & Volume</h2>
            <StatusBadge
              label={connectedStoresCount > 0 ? "Telemetry Pending" : "No Data Available"}
              tone="neutral"
            />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 10 }}>
            {connectedStoresCount > 0
              ? `${connectedStoresCount} store(s) linked. Historical win-rate telemetry will render once order/dispute sync is active (${range}).`
              : `Connect a store to start telemetry sync (${range}).`}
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
            <h2 style={{ margin: 0, fontSize: 15 }}>Pending Tasks & Deadlines</h2>
            <StatusBadge label="DEMO" tone="accent" />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 10 }}>
            Connect a storefront to populate verified bank response deadlines.
          </p>
        </section>
      </div>
    </div>
  );
};