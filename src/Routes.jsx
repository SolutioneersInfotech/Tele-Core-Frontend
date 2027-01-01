import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import ProtectedRoute from "components/ProtectedRoute";

import LandingPage from "pages/landing";
import SolutionsPage from "pages/solutions";
import Login from "pages/login";
import OidcCallback from "pages/auth/Callback";
import PrivacyPage from "pages/legal/Privacy";
import TermsPage from "pages/legal/Terms";
import NotFound from "pages/NotFound";

const Dashboard = lazy(() => import("pages/dashboard"));
const AgentsPage = lazy(() => import("pages/agents"));
const StartCallGuidedWorkflow = lazy(() => import("pages/start-call-campaign"));
const CallHistory = lazy(() => import("pages/call-history"));
const CallTemplates = lazy(() => import("pages/call-templates"));
const ContactsManagement = lazy(() => import("pages/contacts-management"));
const CampaignsPage = lazy(() => import("pages/campaigns"));
const InboundCallsPage = lazy(() => import("pages/inbound-calls"));
const AnalyticsPage = lazy(() => import("pages/analytics"));
const LeadsPage = lazy(() => import("pages/leads"));
const DeveloperPage = lazy(() => import("pages/developer"));
const IntegrationsCatalogPage = lazy(() => import("pages/integrations"));
const AutomationsPage = lazy(() => import("pages/automations"));
const BillingPage = lazy(() => import("pages/billing"));
const OrganizationPage = lazy(() => import("pages/organization"));
const SystemHealthPage = lazy(() => import("pages/system-health"));
const OnboardingPage = lazy(() => import("pages/onboarding"));
const ReadinessCenterPage = lazy(() => import("pages/readiness"));
const BetaFeedbackPage = lazy(() => import("pages/beta-feedback"));
const AdminSettings = lazy(() => import("pages/admin-settings"));
const UserProfile = lazy(() => import("pages/user-profile"));

const PageFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-sm text-muted-foreground animate-pulse">Loading TeleAI...</div>
  </div>
);

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <Suspense fallback={<PageFallback />}>
          <RouterRoutes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/solutions" element={<SolutionsPage />} />
            <Route path="/solutions/:slug" element={<SolutionsPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/auth/callback" element={<OidcCallback />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Protected SaaS routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/leads" element={<ProtectedRoute><LeadsPage mode="leads" /></ProtectedRoute>} />
            <Route path="/follow-ups" element={<ProtectedRoute><LeadsPage mode="follow-ups" /></ProtectedRoute>} />
            <Route path="/agents" element={<ProtectedRoute><AgentsPage /></ProtectedRoute>} />
            <Route path="/user-profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            <Route path="/start-call-campaign" element={<ProtectedRoute><StartCallGuidedWorkflow /></ProtectedRoute>} />
            <Route path="/campaigns" element={<ProtectedRoute><CampaignsPage /></ProtectedRoute>} />
            <Route path="/inbound-calls" element={<ProtectedRoute><InboundCallsPage /></ProtectedRoute>} />
            <Route path="/call-history" element={<ProtectedRoute><CallHistory /></ProtectedRoute>} />
            <Route path="/call-templates" element={<ProtectedRoute><CallTemplates /></ProtectedRoute>} />
            <Route path="/contacts-management" element={<ProtectedRoute><ContactsManagement /></ProtectedRoute>} />
            <Route path="/integrations" element={<ProtectedRoute><IntegrationsCatalogPage /></ProtectedRoute>} />
            <Route path="/automations" element={<ProtectedRoute><AutomationsPage /></ProtectedRoute>} />
            <Route path="/developer-api" element={<ProtectedRoute><DeveloperPage mode="api" /></ProtectedRoute>} />
            <Route path="/billing" element={<ProtectedRoute><BillingPage /></ProtectedRoute>} />
            <Route path="/organization" element={<ProtectedRoute><OrganizationPage /></ProtectedRoute>} />
            <Route path="/system-health" element={<ProtectedRoute><SystemHealthPage /></ProtectedRoute>} />
            <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
            <Route path="/readiness" element={<ProtectedRoute><ReadinessCenterPage /></ProtectedRoute>} />
            <Route path="/beta-feedback" element={<ProtectedRoute><BetaFeedbackPage /></ProtectedRoute>} />
            <Route path="/admin-settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </RouterRoutes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
