import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/StatusBadge";

export const AuthPage: React.FC = () => {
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
    void refreshCount();
    const onConnected = () => {
      void refreshCount();
    };
    window.addEventListener("bonobuy:store-connected", onConnected);
    return () => {
      active = false;
      window.removeEventListener("bonobuy:store-connected", onConnected);
    };
  }, []);

  const { configured, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    const result =
      mode === "signin"
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password);

    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (mode === "signup") {
      setMessage("Kont lan kreye. Verifye imèl ou si Supabase mande konfimasyon.");
    }
  };

  const fallbackLabel =
    connectedCount > 0 ? `${connectedCount} Connected` : "Not Connected";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-canvas)",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 12,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>BONOBUY AI</h1>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
              Zero-Trust Access Gateway
            </p>
          </div>
          <StatusBadge
            label={configured ? "Supabase Ready" : fallbackLabel}
            tone={configured ? "success" : "warning"}
          />
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
            <span style={{ color: "var(--text-secondary)" }}>Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 13,
              }}
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
            <span style={{ color: "var(--text-secondary)" }}>Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 13,
              }}
            />
          </label>

          {error && (
            <div style={{ fontSize: 12, color: "#F05B70", background: "rgba(240,91,112,0.12)", padding: 10, borderRadius: 8 }}>
              {error}
            </div>
          )}
          {message && (
            <div style={{ fontSize: 12, color: "#18C98B", background: "rgba(24,201,139,0.12)", padding: 10, borderRadius: 8 }}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !configured}
            style={{
              background: configured ? "#8065FF" : "#263653",
              color: configured ? "#080D1A" : "#9AA9C2",
              border: "none",
              borderRadius: 8,
              padding: "10px 14px",
              fontWeight: 700,
              fontSize: 13,
              cursor: configured ? "pointer" : "not-allowed",
            }}
          >
            {submitting
              ? "Please wait..."
              : mode === "signin"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "signin" ? "signup" : "signin"));
            setError(null);
            setMessage(null);
          }}
          style={{
            background: "transparent",
            border: "none",
            color: "var(--accent-secondary)",
            fontSize: 12,
            cursor: "pointer",
            textAlign: "left",
            padding: 0,
          }}
        >
          {mode === "signin"
            ? "Pa gen kont? Kreye yon kont"
            : "Ou deja gen kont? Konekte w"}
        </button>
      </div>
    </div>
  );
};
