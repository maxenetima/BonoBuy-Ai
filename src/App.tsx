import React, { useEffect, useState } from "react";
import "./styles/tokens.css";
import { RouteId } from "./types/navigation";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { ExecutiveDashboardPage } from "./pages/ExecutiveDashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { TenantProvider } from "./context/TenantContext";
import { supabase } from "./lib/supabase";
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

const ADMIN_ROLES = new Set(["super_admin", "owner", "admin"]);

const AppContent: React.FC = () => {
  const { user, loading, configured } = useAuth();
  const [activeRoute, setActiveRoute] = useState<RouteId>("executive-dashboard");
  const [canAccessAdmin, setCanAccessAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const verifyAdminAccess = async () => {
      if (!user?.id || !supabase) {
        if (active) setCanAccessAdmin(false);
        return;
      }

      const { data, error } = await supabase
        .from("tenant_members")
        .select("role")
        .eq("user_id", user.id);

      if (!active) return;

      if (error || !data) {
        setCanAccessAdmin(false);
        return;
      }

      const allowed = data.some((row) =>
        ADMIN_ROLES.has(String(row.role ?? "").toLowerCase())
      );
      setCanAccessAdmin(allowed);
    };

    verifyAdminAccess();
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!canAccessAdmin && (activeRoute as string) === "admin") {
      setActiveRoute("executive-dashboard");
    }
  }, [canAccessAdmin, activeRoute]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "var(--bg-canvas)",
          color: "var(--text-secondary)",
        }}
      >
        Loading secure session...
      </div>
    );
  }

  if (configured && !user) {
    return <AuthPage />;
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
        return <EvidenceManagementPage />;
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
    <DashboardLayout
      activeRoute={activeRoute}
      onSelectRoute={handleSelectRoute}
      onOpenAdmin={canAccessAdmin ? () => setActiveRoute("admin" as RouteId) : undefined}
      adminActive={isAdminRoute}
    >
      {renderPage()}
    </DashboardLayout>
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