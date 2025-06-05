import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { CampaignStats } from "@/components/campaign-stats";
import { CampaignsTable } from "@/components/campaigns-table";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight } from "lucide-react";
import type { Campaign } from "@shared/schema";

export default function CampaignsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: campaigns, isLoading } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const filteredCampaigns = campaigns?.filter(campaign =>
    campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-text-primary">All Campaigns</h1>
            <nav className="text-sm text-text-secondary flex items-center">
              <span>Configure</span>
              <ChevronRight className="mx-2 w-3 h-3" />
              <span className="text-lmx-red">Selling Term</span>
            </nav>
          </div>
        </header>

        {/* Campaign Stats */}
        <CampaignStats campaigns={campaigns || []} />

        {/* Main Content */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto">
          {/* Search Bar */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-text-primary mb-4">Search Campaign</h2>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary w-4 h-4" />
              <Input
                type="text"
                placeholder="Type in Campaign name to search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 focus:ring-2 focus:ring-lmx-blue focus:border-lmx-blue"
              />
            </div>
          </div>

          {/* Campaign Table */}
          <CampaignsTable campaigns={filteredCampaigns} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
