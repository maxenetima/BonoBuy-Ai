import React from "react";
import { ModuleShell } from "../protection/ModuleShell";
export const SettingsSecurityPage: React.FC = () => (
  <ModuleShell
    title="Settings & Security"
    phase={5}
    description="MFA enforcement, session management, RBAC checks, and immutable audit logs."
  />
);