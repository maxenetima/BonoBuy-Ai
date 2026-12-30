import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { PLAN_CONFIGS, PlanTier } from "../lib/planLimits";

interface PlanSwitcherProps {
  tenantId: string;
  currentTier?: PlanTier | null;
  currentStoreCount?: number;
  onPlanUpdated?: (tier: PlanTier, maxStores: number) => void;
}

const PLAN_ORDER: PlanTier[] = ["starter", "growth", "scale"];

export const PlanSwitcher: React.FC<PlanSwitcherProps> = ({
  tenantId,
  currentTier = "growth",
  currentStoreCount = 0,
  onPlanUpdated,
}) => {
  const [savingTier, setSavingTier] = useState<PlanTier | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSelectPlan = async (tier: PlanTier) => {
    if (!supabase) {
      setError("Client Supabase indisponible.");
      return;
    }

    const plan = PLAN_CONFIGS[tier];
    setError(null);
    setSuccess(null);
    setSavingTier(tier);

    try {
      const { data, error: rpcError } = await supabase.rpc("set_tenant_plan", {
        p_tier: tier,
      });

      if (rpcError) {
        const { error: updateError } = await supabase
          .from("tenants")
          .update({ plan_tier: tier, max_stores: plan.maxStores })
          .eq("id", tenantId);

        if (updateError) {
          throw updateError;
        }
      } else if (Array.isArray(data) && data[0]) {
        onPlanUpdated?.(data[0].plan_tier as PlanTier, Number(data[0].max_stores));
      }

      onPlanUpdated?.(tier, plan.maxStores);
      window.dispatchEvent(new Event("bonobuy:store-connected"));
      setSuccess(`Offre mise à jour : ${plan.name} (${plan.maxStores} boutiques max).`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Impossible de mettre à jour l'offre.";
      setError(message);
    } finally {
      setSavingTier(null);
    }
  };

  return (
    <section
      style={{
        marginTop: 20,
        borderRadius: 16,
        backgroundColor: "#3b2a24",
        border: "1px solid rgba(212, 175, 55, 0.35)",
        padding: 20,
        color: "#fdf8f3",
      }}
    >
      <div style={{ marginBottom: 14 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#f5c84c" }}>
          Plans & Capacité
        </h3>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#ebd9cf" }}>
          Boutiques actuellement connectées : {currentStoreCount}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 12,
        }}
      >
        {PLAN_ORDER.map((tier) => {
          const plan = PLAN_CONFIGS[tier];
          const isCurrent = currentTier === tier;
          const isSaving = savingTier === tier;
          const belowCurrentStores = currentStoreCount > plan.maxStores;

          return (
            <div
              key={plan.id}
              style={{
                borderRadius: 12,
                padding: 16,
                backgroundColor: "#4a362e",
                border: isCurrent
                  ? "2px solid #f5c84c"
                  : "1px solid rgba(212, 175, 55, 0.25)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <strong style={{ fontSize: 15, color: "#fdf8f3" }}>{plan.name}</strong>
                  <span style={{ fontSize: 16, fontWeight: 700, color: "#f5c84c" }}>
                    {plan.priceMonthlyUsd.toFixed(2)} $
                  </span>
                </div>
                <p style={{ margin: "6px 0 10px", fontSize: 12, color: "#ebd9cf" }}>
                  {plan.tagline}
                </p>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "#fdf8f3", display: "grid", gap: 4 }}>
                  {plan.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || savingTier !== null}
                onClick={() => {
                  void handleSelectPlan(plan.id);
                }}
                style={{
                  padding: "9px 12px",
                  borderRadius: 10,
                  border: "1px solid #d4af37",
                  backgroundColor: isCurrent ? "#2f221d" : "#f5c84c",
                  color: isCurrent ? "#ebd9cf" : "#1f1511",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: isCurrent || savingTier !== null ? "not-allowed" : "pointer",
                }}
              >
                {isCurrent
                  ? "Offre active"
                  : isSaving
                  ? "Mise à jour..."
                  : belowCurrentStores
                  ? `Passer à ${plan.name} (bloquera nouveaux ajouts)`
                  : `Choisir ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {error && (
        <div
          style={{
            marginTop: 12,
            borderRadius: 10,
            padding: "10px 12px",
            fontSize: 13,
            color: "#fca5a5",
            backgroundColor: "rgba(239, 68, 68, 0.16)",
            border: "1px solid rgba(239, 68, 68, 0.45)",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            marginTop: 12,
            borderRadius: 10,
            padding: "10px 12px",
            fontSize: 13,
            color: "#86efac",
            backgroundColor: "rgba(34, 197, 94, 0.14)",
            border: "1px solid rgba(34, 197, 94, 0.4)",
          }}
        >
          {success}
        </div>
      )}
    </section>
  );
};
