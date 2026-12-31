import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const ADMIN_ROLES = new Set(["super_admin", "owner", "admin"]);

export function useAdminAccess(userId?: string | null) {
  const [canAccessAdmin, setCanAccessAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const verify = async () => {
      if (!userId || !supabase) {
        if (active) {
          setCanAccessAdmin(false);
          setCheckingAdmin(false);
        }
        return;
      }

      setCheckingAdmin(true);
      const { data, error } = await supabase
        .from("tenant_members")
        .select("role")
        .eq("user_id", userId);

      if (!active) return;

      if (error || !data) {
        setCanAccessAdmin(false);
      } else {
        const allowed = data.some((row) =>
          ADMIN_ROLES.has(String(row.role ?? "").toLowerCase())
        );
        setCanAccessAdmin(allowed);
      }
      setCheckingAdmin(false);
    };

    verify();
    return () => {
      active = false;
    };
  }, [userId]);

  return { canAccessAdmin, checkingAdmin };
}