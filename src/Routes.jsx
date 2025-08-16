import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
// Add your imports here
import Dashboard from "pages/dashboard";
import StartCallCampaignModal from "pages/start-call-campaign";
import CallHistory from "pages/call-history";
import CallTemplates from "pages/call-templates";
import ContactsManagement from "pages/contacts-management";
import AdminSettings from "pages/admin-settings";
import Login from "pages/login";
import UserProfile from "pages/user-profile";
import NotFound from "pages/NotFound";
import TrainCallingAgent from "pages/train-calling-agent"

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your routes here */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/user-profile" element={<UserProfile />} />
        <Route path="/start-call-campaign" element={<StartCallCampaignModal />} />
        <Route path="/call-history" element={<CallHistory />} />
        <Route path="/call-templates" element={<CallTemplates />} />
        <Route path="/contacts-management" element={<ContactsManagement />} />
        <Route path="/admin-settings" element={<AdminSettings />} />
        <Route path="/train-agent" element={<TrainCallingAgent />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;