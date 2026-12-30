export type AppRole =
  | "super_admin"
  | "admin"
  | "security_admin"
  | "support_agent"
  | "finance_admin"
  | "store_owner"
  | "store_staff";

export interface Tenant {
  id: string;
  name: string;
  source_type: "bonobuy" | "shopify" | "woocommerce" | "external";
  external_ref: string | null;
  is_connected: boolean;
  is_demo: boolean;
  created_at: string;
}

export interface Dispute {
  id: string;
  tenant_id: string;
  order_id: string | null;
  reason_code: string;
  reason_label: string;
  amount_cents: number;
  currency: string;
  status:
    | "new"
    | "needs_evidence"
    | "draft_ready"
    | "pending_approval"
    | "submitted"
    | "won"
    | "lost";
  bank_outcome: "won" | "lost" | "pending" | null;
  due_at: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface EvidenceItem {
  id: string;
  tenant_id: string;
  dispute_id: string;
  kind: string;
  storage_bucket: string;
  object_path: string | null;
  is_missing: boolean;
  notes: string | null;
  created_at: string;
}

export interface FraudAlert {
  id: string;
  tenant_id: string;
  risk_score: number;
  severity: "low" | "medium" | "high" | "critical";
  reason: string;
  recommended_action: string | null;
  investigation_status: "open" | "reviewing" | "cleared" | "escalated";
  is_demo: boolean;
  created_at: string;
}

export interface TrustScore {
  id: string;
  tenant_id: string;
  score: number;
  delivered_orders: number;
  cancellations: number;
  delivery_delays: number;
  verified_complaints: number;
  chargeback_count: number;
  calculation_notes: string | null;
  computed_at: string;
}

export interface BillingEntry {
  id: string;
  tenant_id: string;
  dispute_id: string | null;
  entry_type: "monthly_subscription" | "bonobuy_managed_fee" | "external_won_fee";
  amount_cents: number;
  currency: string;
  idempotency_key: string;
  status: "pending_approval" | "approved" | "invoiced" | "paid" | "void";
  created_at: string;
}

export interface AuditLog {
  id: string;
  tenant_id: string | null;
  actor_user_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  outcome: "success" | "denied" | "error";
  created_at: string;
}