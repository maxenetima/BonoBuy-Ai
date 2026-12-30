import React, { useState } from "react";
import { RouteId } from "../types/navigation";
import { Sidebar } from "../components/Sidebar";
import { TopBar } from "../components/TopBar";

interface Props {
  activeRoute: RouteId;
  onSelectRoute: (route: RouteId) => void;
  children: React.ReactNode;
  onOpenAdmin?: () => void;
  adminActive?: boolean;
}

export const DashboardLayout: React.FC<Props> = ({
  activeRoute,
  onSelectRoute,
  children,
  onOpenAdmin,
  adminActive = false,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [lang, setLang] = useState<"EN" | "ES" | "FR">("EN");

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-canvas)" }}>
      <Sidebar
        activeRoute={activeRoute}
        onSelect={onSelectRoute}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onOpenAdmin={onOpenAdmin}
        adminActive={adminActive}
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopBar
          activeRoute={activeRoute}
          onSelectRoute={onSelectRoute}
          lang={lang}
          onChangeLang={setLang}
        />
        <main style={{ padding: 24, flex: 1 }}>{children}</main>
      </div>
    </div>
  );
};