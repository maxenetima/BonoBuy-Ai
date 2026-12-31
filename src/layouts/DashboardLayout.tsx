import React, { useEffect, useState } from "react";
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

const MOBILE_BREAKPOINT = 1024;

export const DashboardLayout: React.FC<Props> = ({
  activeRoute,
  onSelectRoute,
  children,
  onOpenAdmin,
  adminActive = false,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uiLang, setUiLang] = useUiLang();

  const lang = uiLang.toUpperCase() as "EN" | "ES" | "FR";

  const handleChangeLang = (nextLang: "EN" | "ES" | "FR") => {
    setUiLang(nextLang.toLowerCase() as UiLang);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > MOBILE_BREAKPOINT) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSelectRoute = (route: RouteId) => {
    onSelectRoute(route);
    setMobileMenuOpen(false);
  };

  const handleOpenAdmin = onOpenAdmin
    ? () => {
        onOpenAdmin();
        setMobileMenuOpen(false);
      }
    : undefined;

  return (
    <div className={`bb-layout ${mobileMenuOpen ? "bb-layout--drawer-open" : ""}`}>
      <style>{`
        .bb-layout {
          display: flex;
          min-height: 100dvh;
          width: 100%;
          max-width: 100vw;
          background: var(--bg-canvas);
          position: relative;
          overflow-x: clip;
        }
        .bb-sidebar-desktop {
          flex-shrink: 0;
        }
        .bb-mobile-header {
          display: none;
        }
        .bb-drawer-backdrop {
          display: none;
        }
        .bb-drawer-panel {
          display: none;
        }
        .bb-main-shell {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
          width: 100%;
        }
        .bb-main-content {
          padding: 24px;
          flex: 1;
          min-width: 0;
          width: 100%;
          box-sizing: border-box;
        }
        @media (max-width: 1024px) {
          .bb-sidebar-desktop {
            display: none !important;
          }
          .bb-mobile-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 14px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            background: var(--bg-canvas);
            position: sticky;
            top: 0;
            z-index: 40;
          }
          .bb-layout--drawer-open .bb-drawer-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.6);
            z-index: 49;
          }
          .bb-layout--drawer-open .bb-drawer-panel {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            width: min(84vw, 300px);
            max-width: 84vw;
            z-index: 50;
            overflow-y: auto;
            box-shadow: 4px 0 24px rgba(0, 0, 0, 0.5);
          }
          .bb-main-content {
            padding: 12px;
          }
        }
      `}</style>

      <div className="bb-sidebar-desktop">
        <Sidebar
          activeRoute={activeRoute}
          onSelect={handleSelectRoute}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onOpenAdmin={handleOpenAdmin}
          adminActive={adminActive}
        />
      </div>

      <div
        className="bb-drawer-backdrop"
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <div className="bb-drawer-panel">
        <Sidebar
          activeRoute={activeRoute}
          onSelect={handleSelectRoute}
          collapsed={false}
          onToggleCollapse={() => setMobileMenuOpen(false)}
          onOpenAdmin={handleOpenAdmin}
          adminActive={adminActive}
        />
      </div>

      <div className="bb-main-shell">
        <div className="bb-mobile-header">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Ouvrir le menu"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.06)",
              color: "var(--text-primary, #ffffff)",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>
              {mobileMenuOpen ? "✕" : "☰"}
            </span>
            <span>Menu</span>
          </button>

          <span
            style={{
              fontWeight: 700,
              fontSize: 14,
              color: "var(--text-primary, #ffffff)",
              letterSpacing: "0.02em",
            }}
          >
            BONOBUY AI
          </span>
        </div>

        <TopBar
          activeRoute={activeRoute}
          onSelectRoute={handleSelectRoute}
          lang={lang}
          onChangeLang={handleChangeLang}
        />

        <main className="bb-main-content">{children}</main>
      </div>
    </div>
  );
};