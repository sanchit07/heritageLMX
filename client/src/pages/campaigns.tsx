import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { CampaignStats } from "@/components/campaign-stats";
import { CampaignsTable } from "@/components/campaigns-table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Globe, Bell, User } from "lucide-react";
import type { Campaign } from "@shared/schema";

export default function CampaignsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBy, setFilterBy] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("generated");

  const { data: campaigns, isLoading } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const filteredCampaigns = campaigns?.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || campaign.status === selectedStatus;
    
    // Filter by campaign type and roadblock status
    let matchesFilter = true;
    if (filterBy === "Active") {
      matchesFilter = campaign.status === "active";
    } else if (filterBy === "Completed") {
      matchesFilter = campaign.status === "completed";
    } else if (filterBy === "Roadblock") {
      matchesFilter = campaign.isRoadblock === true;
    } else if (filterBy === "Non-Roadblock") {
      matchesFilter = campaign.isRoadblock !== true;
    }
    
    return matchesSearch && matchesStatus && matchesFilter;
  }) || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-mw-red text-xl font-semibold">All Campaigns</span>
            </div>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
              <div className="text-xs text-gray-500">Powered by Translate</div>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">1</div>
              </div>
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Campaign Stats */}
        <CampaignStats 
          campaigns={campaigns || []} 
          selectedStatus={selectedStatus}
          onStatusSelect={setSelectedStatus}
        />

        {/* Main Content */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto">
          {/* Search and Filter Section */}
          <div className="mb-6 grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-text-primary mb-3">Search Campaign</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Type in Campaign name to search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 focus:ring-2 focus:ring-mw-blue focus:border-mw-blue"
                />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-medium text-text-primary mb-3">Filter By</h3>
              <Select value={filterBy} onValueChange={setFilterBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Roadblock">Roadblock</SelectItem>
                  <SelectItem value="Non-Roadblock">Non-Roadblock</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Campaign Table */}
          <CampaignsTable campaigns={filteredCampaigns} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
