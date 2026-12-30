import { supabase } from "../lib/supabase";

export async function logAuditEvent(params: {
  tenantId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  outcome?: "success" | "denied" | "error";
  metadata?: Record<string, unknown>;
}) {
  if (!supabase) return;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return;

  await supabase.from("audit_logs").insert({
    tenant_id: params.tenantId ?? null,
    actor_user_id: userData.user.id,
    action: params.action,
    resource_type: params.resourceType,
    resource_id: params.resourceId ?? null,
    outcome: params.outcome ?? "success",
    metadata: params.metadata ?? {},
  });
}