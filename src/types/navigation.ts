export type NavGroup =
  | "OVERVIEW"
  | "PROTECTION"
  | "OPERATIONS"
  | "BUSINESS"
  | "INSIGHTS"
  | "SYSTEM";

export type RouteId =
  | "executive-dashboard"
  | "ai-fraud-detection"
  | "chargeback-defense"
  | "ai-response-writer"
  | "seller-trust-score"
  | "risk-monitoring"
  | "orders-transactions"
  | "evidence-management"
  | "dispute-history"
  | "stores-integrations"
  | "users-sellers"
  | "plans-billing"
  | "analytics-reports"
  | "notifications"
  | "settings-security"
  | "support-center";

export interface NavItem {
  id: RouteId;
  label: string;
  group: NavGroup;
  phase: number;
  badge?: string;
}
