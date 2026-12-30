import React from "react";
import { ModuleShell } from "../protection/ModuleShell";
export const NotificationsPage: React.FC = () => (
  <ModuleShell
    title="Notifications"
    phase={5}
    description="Security alerts, dispute deadlines, and system events."
  />
);