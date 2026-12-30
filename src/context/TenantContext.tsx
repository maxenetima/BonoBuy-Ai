import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";
import type { AppRole, Tenant } from "../types/domain";

interface TenantContextValue {
  tenants: Tenant[];
  activeTenant: Tenant | null;
  activeRole: AppRole | null;
  loading: boolean;
  setActiveTenantId: (id: string) => void;
  refreshTenants: () => Promise<void>;
  createTenant: (
    name: string,
    sourceType: Tenant["source_type"]
  ) => Promise<{ error: string | null }>;
}

const TenantContext = createContext<TenantContextValue | null>(null);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);
  const [roleMap, setRoleMap] = useState<Record<string, AppRole>>({});
  const [loading, setLoading] = useState(false);

  const refreshTenants = async () => {
    if (!supabase || !user) {
      setTenants([]);
      setRoleMap({});
      return;
    }
    setLoading(true);
    const { data: memberships } = await supabase
      .from("tenant_memberships")
      .select("tenant_id, role")
      .eq("user_id", user.id)
      .eq("is_active", true);

    const nextRoleMap: Record<string, AppRole> = {};
    const ids = (memberships ?? []).map((m) => {
      nextRoleMap[m.tenant_id] = m.role as AppRole;
      return m.tenant_id;
    });
    setRoleMap(nextRoleMap);

    if (ids.length === 0) {
      setTenants([]);
      setActiveTenantId(null);
      setLoading(false);
      return;
    }

    const { data: tenantRows } = await supabase
      .from("tenants")
      .select("*")
      .in("id", ids)
      .order("created_at", { ascending: false });

    const list = (tenantRows ?? []) as Tenant[];
    setTenants(list);
    if (!activeTenantId || !ids.includes(activeTenantId)) {
      setActiveTenantId(list[0]?.id ?? null);
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshTenants();
  }, [user?.id]);

  const createTenant = async (name: string, sourceType: Tenant["source_type"]) => {
    if (!supabase || !user) return { error: "Supabase poko konekte." };
    const { data: tenant, error: tErr } = await supabase
      .from("tenants")
      .insert({
        name,
        source_type: sourceType,
        created_by: user.id,
        is_connected: false,
        is_demo: false,
      })
      .select()
      .single();

    if (tErr || !tenant) return { error: tErr?.message ?? "Pa ka kreye magazen an." };

    const { error: mErr } = await supabase.from("tenant_memberships").insert({
      tenant_id: tenant.id,
      user_id: user.id,
      role: "store_owner",
      is_active: true,
    });
    if (mErr) return { error: mErr.message };

    await refreshTenants();
    setActiveTenantId(tenant.id);
    return { error: null };
  };

  const activeTenant = tenants.find((t) => t.id === activeTenantId) ?? null;
  const activeRole = activeTenant ? roleMap[activeTenant.id] ?? null : null;

  return (
    <TenantContext.Provider
      value={{
        tenants,
        activeTenant,
        activeRole,
        loading,
        setActiveTenantId,
        refreshTenants,
        createTenant,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error("useTenant must be used inside TenantProvider");
  return ctx;
};