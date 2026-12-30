import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { NavItem } from "../types/navigation";
import { StatusBadge } from "../components/StatusBadge";

interface ModulePlaceholderPageProps {
  item: NavItem;
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({ item }) => {
  const [connectedCount, setConnectedCount] = useState<number>(0);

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

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        maxWidth: 720,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>{item.label}</h1>
        <StatusBadge
          label={connectedCount > 0 ? `${connectedCount} Connected` : "Not Connected"}
          tone={connectedCount > 0 ? "success" : "warning"}
        />
      </div>
      <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
        Scheduled for <strong>Phase {item.phase}</strong>. No fabricated records are rendered here.
      </p>
      <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
        Status: <strong>No Data Available</strong>
      </div>
    </div>
  );
};
