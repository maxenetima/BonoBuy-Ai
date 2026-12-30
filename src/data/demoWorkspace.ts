import { NavItem } from "../types/navigation";

export const NAV_ITEMS: NavItem[] = [
  { id: "executive-dashboard", label: "Executive Dashboard", group: "OVERVIEW", phase: 2 },
  { id: "ai-fraud-detection", label: "AI Fraud Detection", group: "PROTECTION", phase: 9 },
  { id: "chargeback-defense", label: "Chargeback Defense", group: "PROTECTION", phase: 7 },
  { id: "ai-response-writer", label: "AI Response Writer", group: "PROTECTION", phase: 8 },
  { id: "seller-trust-score", label: "Seller Trust Score", group: "PROTECTION", phase: 10 },
  { id: "risk-monitoring", label: "Risk Monitoring", group: "PROTECTION", phase: 9 },
  { id: "orders-transactions", label: "Orders & Transactions", group: "OPERATIONS", phase: 6 },
  { id: "evidence-management", label: "Evidence Management", group: "OPERATIONS", phase: 7 },
  { id: "dispute-history", label: "Dispute History", group: "OPERATIONS", phase: 7 },
  { id: "stores-integrations", label: "Stores & Integrations", group: "BUSINESS", phase: 6, badge: "Not Connected" },
  { id: "users-sellers", label: "Users & Sellers", group: "BUSINESS", phase: 4 },
  { id: "plans-billing", label: "Plans & Billing", group: "BUSINESS", phase: 11 },
  { id: "analytics-reports", label: "Analytics & Reports", group: "INSIGHTS", phase: 12 },
  { id: "notifications", label: "Notifications", group: "SYSTEM", phase: 5 },
  { id: "settings-security", label: "Settings & Security", group: "SYSTEM", phase: 5 },
  { id: "support-center", label: "Support Center", group: "SYSTEM", phase: 2 },
];

export const DEMO_KPIS = [
  { label: "Total Transactions", value: "1,420", delta: "DEMO fixture", tone: "neutral" as const },
  { label: "Total Chargebacks", value: "18", delta: "DEMO fixture", tone: "warning" as const },
  { label: "Chargebacks Won", value: "14", delta: "77.8% (target 80%)", tone: "success" as const },
  { label: "Chargebacks Lost", value: "4", delta: "Verified outcomes", tone: "danger" as const },
  { label: "Pending Disputes", value: "3", delta: "Evidence check", tone: "warning" as const },
  { label: "Fraud Alerts", value: "9", delta: "Review required", tone: "danger" as const },
  { label: "Active Stores", value: "0", delta: "Not Connected", tone: "neutral" as const },
  { label: "Platform Revenue", value: "$0.00", delta: "No live billing", tone: "neutral" as const },
];
