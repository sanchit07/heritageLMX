import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardPage from "@/pages/dashboard";
import RegistryPage from "@/pages/registry";
import AddInventoryPage from "@/pages/add-inventory";
import EditInventoryPage from "@/pages/edit-inventory";
import CampaignsPage from "@/pages/campaigns";
import PlanCampaignPage from "@/pages/plan-campaign";
import ReviewCampaignPage from "@/pages/review-campaign";
import CreativesPage from "@/pages/creatives";
import AssignCreativePage from "@/pages/assign-creative";
import EditCreativePage from "@/pages/edit-creative";
import DeliverySummaryPage from "@/pages/delivery-summary";
import ProofOfPlayManagement from "@/pages/proof-of-play-management";
import ProposalPage from "@/pages/proposal";
import OptimisePage from "@/pages/negotiation-schedule-based";
import MapView from "@/pages/map-view";
import AvailabilityView from "@/pages/availability-view";
import SellingTermsPage from "@/pages/selling-terms";
import InvoicePage from "@/pages/invoice";
import CreateInvoicePage from "@/pages/create-invoice";
import InvoiceSummaryPage from "@/pages/invoice-summary";
import FinalInvoicePage from "@/pages/final-invoice";
import PlaceholderPage from "@/pages/placeholder";
import PublisherDashboard from "@/pages/publisher-dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={DashboardPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/campaigns" component={CampaignsPage} />
      <Route path="/campaigns/review/:id" component={ReviewCampaignPage} />
      <Route path="/campaigns/creatives/:id" component={CreativesPage} />
      <Route path="/campaigns/assign-creative/:id" component={AssignCreativePage} />
      <Route path="/campaigns/edit-creative/:id/:creativeId" component={EditCreativePage} />
      <Route path="/campaigns/delivery-summary/:id" component={DeliverySummaryPage} />
      <Route path="/campaigns/proof-of-play/:id" component={ProofOfPlayManagement} />
      <Route path="/optimise" component={OptimisePage} />
      <Route path="/optimise/schedule-based" component={OptimisePage} />
      <Route path="/map-view" component={MapView} />
      <Route path="/availability-view" component={AvailabilityView} />
      <Route path="/registry" component={RegistryPage} />
      <Route path="/add-inventory/:type" component={AddInventoryPage} />
      <Route path="/edit-inventory/:id" component={EditInventoryPage} />
      <Route path="/connect" component={() => <PlaceholderPage title="Connect" />} />
      <Route path="/deals" component={() => <PlaceholderPage title="Deals" />} />
      <Route path="/deals/quick-quotation" component={() => <PlaceholderPage title="Quick Quotation" />} />
      <Route path="/deals/plan-campaign" component={PlanCampaignPage} />
      <Route path="/deals/proposal" component={ProposalPage} />
      <Route path="/measure" component={() => <PlaceholderPage title="Measure" />} />
      <Route path="/content" component={() => <PlaceholderPage title="Content Suite" />} />
      <Route path="/invoice" component={InvoicePage} />
      <Route path="/invoice/create" component={CreateInvoicePage} />
      <Route path="/invoice/summary" component={InvoiceSummaryPage} />
      <Route path="/invoice/final" component={FinalInvoicePage} />
      <Route path="/manage-dsp" component={() => <PlaceholderPage title="Manage DSP" />} />
      <Route path="/configure/selling-term" component={SellingTermsPage} />
      <Route path="/configure/:section" component={() => <PlaceholderPage title="Configuration" />} />
      <Route path="/configuration" component={() => <PlaceholderPage title="Configuration" />} />
      <Route path="/publisher" component={PublisherDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
