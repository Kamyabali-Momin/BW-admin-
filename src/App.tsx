import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "./components/layout/AdminLayout";
import { CampaignResults } from "./pages/CampaignResults";
import { SalesDashboard } from "./pages/SalesDashboard";
import { InfluencerOverview } from "./pages/reporting/InfluencerOverview";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/campaign-results" element={<CampaignResults />} />
          <Route path="/sales-dashboard" element={<SalesDashboard />} />
          <Route
            path="/reporting/influencer-overview"
            element={<InfluencerOverview />} />
          
          <Route path="*" element={<Navigate to="/sales-dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>);

}