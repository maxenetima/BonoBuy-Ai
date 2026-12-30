import React from "react";
import { ModuleShell } from "../protection/ModuleShell";
export const DisputeHistoryPage: React.FC = () => (
  <ModuleShell
    title="Dispute History"
    phase={7}
    description="Archive of verified bank decisions (won / lost / pending)."
  />
);