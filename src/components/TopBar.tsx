import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { NAV_ITEMS } from "../data/demoWorkspace";
import { RouteId } from "../types/navigation";
import { StatusBadge } from "./StatusBadge";

interface Props {
  activeRoute: RouteId;
  onSelectRoute: (route: RouteId) => void;
  lang: "EN" | "ES" | "FR";
  onChangeLang: (lang: "EN" | "ES" | "FR") => void;
}

export const TopBar: React.FC<Props> = ({
  activeRoute,
  onSelectRoute,
  lang,
  onChangeLang,
}) => {
  const [query, setQuery] = useState("");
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

  const current = NAV_ITEMS.find((n) => n.id === activeRoute);

  const suggestions = query.trim()
    ? NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(query.toLowerCase())).slice(0, 5)
    : [];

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
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          {current?.group ?? "OVERVIEW"}
        </span>
        <span style={{ color: "var(--text-secondary)" }}>/</span>
        <strong style={{ fontSize: 14 }}>{current?.label ?? "Executive Dashboard"}</strong>
        <StatusBadge
          label={connectedCount > 0 ? `${connectedCount} Connected` : "Not Connected"}
          tone={connectedCount > 0 ? "success" : "warning"}
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Global search modules..."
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
                {s.label}
              </button>
            ))}
          </div>
        )}

        <select
          aria-label="Response language"
          value={lang}
          onChange={(e) => onChangeLang(e.target.value as "EN" | "ES" | "FR")}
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
