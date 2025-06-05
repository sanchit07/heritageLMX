import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import CampaignsPage from "@/pages/campaigns";
import PlaceholderPage from "@/pages/placeholder";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={CampaignsPage} />
      <Route path="/campaigns" component={CampaignsPage} />
      <Route path="/dashboard" component={() => <PlaceholderPage title="Dashboard" />} />
      <Route path="/registry" component={() => <PlaceholderPage title="Registry" />} />
      <Route path="/connect" component={() => <PlaceholderPage title="Connect" />} />
      <Route path="/deals" component={() => <PlaceholderPage title="Deals" />} />
      <Route path="/content" component={() => <PlaceholderPage title="Content" />} />
      <Route path="/manage-dsp" component={() => <PlaceholderPage title="Manage DSP" />} />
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
