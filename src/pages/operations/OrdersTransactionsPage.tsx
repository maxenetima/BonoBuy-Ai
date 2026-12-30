import React from "react";
import { ModuleShell } from "../protection/ModuleShell";
export const OrdersTransactionsPage: React.FC = () => (
  <ModuleShell
    title="Orders & Transactions"
    phase={6}
    description="Tenant-scoped orders, payment references, and delivery confirmations."
  />
);