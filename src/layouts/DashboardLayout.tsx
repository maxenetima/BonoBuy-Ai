import React, { useState } from "react";
import { RouteId } from "../types/navigation";
import { Sidebar } from "../components/Sidebar";
import { TopBar } from "../components/TopBar";
import { useUiLang, type UiLang } from "../lib/i18n";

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
  const [uiLang, setUiLang] = useUiLang();

  const lang = uiLang.toUpperCase() as "EN" | "ES" | "FR";

  const handleChangeLang = (nextLang: "EN" | "ES" | "FR") => {
    setUiLang(nextLang.toLowerCase() as UiLang);
  };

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
          onChangeLang={handleChangeLang}
        />
        <main style={{ padding: 24, flex: 1 }}>{children}</main>
      </div>
    </div>
  );
};