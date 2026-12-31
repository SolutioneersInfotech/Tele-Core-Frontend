import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import ProtectedRoute from "components/ProtectedRoute";

import LandingPage from "pages/landing";
import Login from "pages/login";
import OidcCallback from "pages/auth/Callback";
import PrivacyPage from "pages/legal/Privacy";
import TermsPage from "pages/legal/Terms";
import Dashboard from "pages/dashboard";
import AgentsPage from "pages/agents";
import StartCallGuidedWorkflow from "pages/start-call-campaign";
import CallHistory from "pages/call-history";
import CallTemplates from "pages/call-templates";
import ContactsManagement from "pages/contacts-management";
import CampaignsPage from "pages/campaigns";
import InboundCallsPage from "pages/inbound-calls";
import AnalyticsPage from "pages/analytics";
import LeadsPage from "pages/leads";
import DeveloperPage from "pages/developer";
import IntegrationsCatalogPage from "pages/integrations";
import AutomationsPage from "pages/automations";
import BillingPage from "pages/billing";
import OrganizationPage from "pages/organization";
import AdminSettings from "pages/admin-settings";
import UserProfile from "pages/user-profile";
import NotFound from "pages/NotFound";

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <RouterRoutes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<OidcCallback />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Protected SaaS routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads"
            element={
              <ProtectedRoute>
                <LeadsPage mode="leads" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/follow-ups"
            element={
              <ProtectedRoute>
                <LeadsPage mode="follow-ups" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agents"
            element={
              <ProtectedRoute>
                <AgentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/start-call-campaign"
            element={
              <ProtectedRoute>
                <StartCallGuidedWorkflow />
              </ProtectedRoute>
            }
          />
          <Route
            path="/campaigns"
            element={
              <ProtectedRoute>
                <CampaignsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inbound-calls"
            element={
              <ProtectedRoute>
                <InboundCallsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/call-history"
            element={
              <ProtectedRoute>
                <CallHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/call-templates"
            element={
              <ProtectedRoute>
                <CallTemplates />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contacts-management"
            element={
              <ProtectedRoute>
                <ContactsManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/integrations"
            element={
              <ProtectedRoute>
                <IntegrationsCatalogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/automations"
            element={
              <ProtectedRoute>
                <AutomationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/developer-api"
            element={
              <ProtectedRoute>
                <DeveloperPage mode="api" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing"
            element={
              <ProtectedRoute>
                <BillingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organization"
            element={
              <ProtectedRoute>
                <OrganizationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-settings"
            element={
              <ProtectedRoute>
                <AdminSettings />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
