import React, { useEffect, useState } from "react";
import "./index.css";
import "./styles/tokens.css";
import { RouteId } from "./types/navigation";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { ExecutiveDashboardPage } from "./pages/ExecutiveDashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { TenantProvider, useTenant } from "./context/TenantContext";
import { useAdminAccess } from "./hooks/useAdminAccess";
import { useUiLang, TRANSLATIONS } from "./lib/i18n";
import AdminDashboard from "./pages/AdminDashboard";
import { AiFraudDetectionPage } from "./pages/protection/AiFraudDetectionPage";
import { ChargebackDefensePage } from "./pages/protection/ChargebackDefensePage";
import { AiResponseWriterPage } from "./pages/protection/AiResponseWriterPage";
import { SellerTrustScorePage } from "./pages/protection/SellerTrustScorePage";
import { RiskMonitoringPage } from "./pages/protection/RiskMonitoringPage";
import { OrdersTransactionsPage } from "./pages/operations/OrdersTransactionsPage";
import { EvidenceManagementPage } from "./pages/operations/EvidenceManagementPage";
import { DisputeHistoryPage } from "./pages/operations/DisputeHistoryPage";
import StoresIntegrationsPage from "./pages/business/StoresIntegrationsPage";
import { UsersSellersPage } from "./pages/business/UsersSellersPage";
import { PlansBillingPage } from "./pages/business/PlansBillingPage";
import { AnalyticsReportsPage } from "./pages/insights/AnalyticsReportsPage";
import { NotificationsPage } from "./pages/system/NotificationsPage";
import { SettingsSecurityPage } from "./pages/system/SettingsSecurityPage";
import { SupportCenterPage } from "./pages/system/SupportCenterPage";

const AppContent: React.FC = () => {
  const { user, loading, configured } = useAuth();
  const tenantContext = useTenant() as {
    activeTenantId?: string | null;
    currentTenantId?: string | null;
    tenant?: { id?: string | null } | null;
  };
  const activeTenantId =
    tenantContext.activeTenantId ??
    tenantContext.currentTenantId ??
    tenantContext.tenant?.id ??
    "";

  const { canAccessAdmin } = useAdminAccess(user?.id);
  const [activeRoute, setActiveRoute] = useState<RouteId>("executive-dashboard");
  const [uiLang] = useUiLang();
  const t = TRANSLATIONS[uiLang];

  useEffect(() => {
    if (!canAccessAdmin && (activeRoute as string) === "admin") {
      setActiveRoute("executive-dashboard");
    }
  }, [canAccessAdmin, activeRoute]);

  if (loading) {
    return (
      <div
        className="bb-app-shell"
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "clamp(16px, 4vw, 32px)",
          background: "var(--bg-canvas)",
          color: "var(--text-secondary)",
        }}
      >
        Loading secure session...
      </div>
    );
  }

  if (configured && !user) {
    return (
      <div className="bb-app-shell">
        <AuthPage />
      </div>
    );
  }

  const isAdminRoute = canAccessAdmin && (activeRoute as string) === "admin";

  const handleSelectRoute = (route: RouteId) => {
    if (!canAccessAdmin && (route as string) === "admin") {
      setActiveRoute("executive-dashboard");
      return;
    }
    setActiveRoute(route);
  };

  const renderPage = () => {
    switch (activeRoute as string) {
      case "admin":
        return canAccessAdmin ? <AdminDashboard /> : <ExecutiveDashboardPage />;
      case "executive-dashboard":
        return <ExecutiveDashboardPage />;
      case "ai-fraud-detection":
        return <AiFraudDetectionPage />;
      case "chargeback-defense":
        return <ChargebackDefensePage />;
      case "ai-response-writer":
        return <AiResponseWriterPage />;
      case "seller-trust-score":
        return <SellerTrustScorePage />;
      case "risk-monitoring":
        return <RiskMonitoringPage />;
      case "orders-transactions":
        return <OrdersTransactionsPage />;
      case "evidence-management":
        return activeTenantId ? (
          <EvidenceManagementPage tenantId={activeTenantId} />
        ) : (
          <div className="p-4 sm:p-6 text-sm text-slate-400">
            {t.selectStoreEvidence}
          </div>
        );
      case "dispute-history":
        return <DisputeHistoryPage />;
      case "stores-integrations":
        return <StoresIntegrationsPage />;
      case "users-sellers":
        return <UsersSellersPage />;
      case "plans-billing":
        return <PlansBillingPage />;
      case "analytics-reports":
        return <AnalyticsReportsPage />;
      case "notifications":
        return <NotificationsPage />;
      case "settings-security":
        return <SettingsSecurityPage />;
      case "support-center":
        return <SupportCenterPage />;
      default:
        return <ExecutiveDashboardPage />;
    }
  };

  return (
    <div className="bb-app-shell">
      <DashboardLayout
        activeRoute={activeRoute}
        onSelectRoute={handleSelectRoute}
        onOpenAdmin={
          canAccessAdmin ? () => setActiveRoute("admin" as RouteId) : undefined
        }
        adminActive={isAdminRoute}
      >
        <div className="bb-page-container">{renderPage()}</div>
      </DashboardLayout>
    </div>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <TenantProvider>
      <AppContent />
    </TenantProvider>
  </AuthProvider>
);

export default App;