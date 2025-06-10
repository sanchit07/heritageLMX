import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Users, Target, Filter, Search, Plus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScheduleDialog } from "@/components/schedule-dialog";
import { FilterDialog } from "@/components/filter-dialog";
import type { Billboard } from "@shared/schema";

interface CampaignData {
  name: string;
  startDate: string;
  endDate: string;
  buyerType: string;
  buyer: string;
  agency: string;
  category: string;
  subCategory: string;
  targetAudience: string[];
}

interface SelectedSite {
  id: number;
  name: string;
  location: string;
  impressions: number;
  uniqueReach: number;
  price: number;
  type: "Digital" | "Classic";
  schedules: SiteSchedule[];
}

interface SiteSchedule {
  id: string;
  startDate: string;
  endDate: string;
  playDays: string[];
  timeSlots: string[];
  spotsPerLoop: number;
  totalSpots: number;
}

export default function PlanCampaignPage() {
  const [location, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [selectedSiteForSchedule, setSelectedSiteForSchedule] = useState<SelectedSite | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showPOISearch, setShowPOISearch] = useState(false);
  
  const [campaignData, setCampaignData] = useState<CampaignData>({
    name: "Campaign_1306",
    startDate: "2025-06-10",
    endDate: "2025-07-09",
    buyerType: "Direct Buyer",
    buyer: "Sanchit Neema",
    agency: "DOMINOS",
    category: "Food & Drink",
    subCategory: "Italian Cuisine",
    targetAudience: []
  });

  const [selectedSites, setSelectedSites] = useState<SelectedSite[]>([]);
  const [filters, setFilters] = useState({
    venueType: [],
    location: [],
    siteType: [],
    screenType: []
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch available billboards/sites
  const { data: availableSites, isLoading } = useQuery({
    queryKey: ["/api/billboards"],
    select: (data: Billboard[]) => data.filter(site => site.status === "available")
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create campaign");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Campaign created successfully"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      setLocation("/campaigns");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create campaign",
        variant: "destructive"
      });
    }
  });

  const updateCampaignField = (field: keyof CampaignData, value: any) => {
    setCampaignData(prev => ({ ...prev, [field]: value }));
  };

  const addTargetAudience = () => {
    // Implement target audience addition logic
    console.log("Add target audience");
  };

  const toggleSiteSelection = (site: Billboard) => {
    const existing = selectedSites.find(s => s.id === site.id);
    if (existing) {
      setSelectedSites(prev => prev.filter(s => s.id !== site.id));
    } else {
      const newSite: SelectedSite = {
        id: site.id,
        name: site.name,
        location: site.location,
        impressions: Math.floor(Math.random() * 500000) + 100000,
        uniqueReach: Math.floor(Math.random() * 200000) + 50000,
        price: parseInt(site.weeklyPrice?.replace(/[^\d]/g, '') || '1000'),
        type: site.inventoryType as "Digital" | "Classic",
        schedules: []
      };
      setSelectedSites(prev => [...prev, newSite]);
    }
  };

  const addScheduleToSite = (siteId: number) => {
    const site = selectedSites.find(s => s.id === siteId);
    if (site) {
      setSelectedSiteForSchedule(site);
      setShowScheduleDialog(true);
    }
  };

  const handleScheduleSave = (scheduleData: any) => {
    if (selectedSiteForSchedule) {
      const newSchedule: SiteSchedule = {
        id: `schedule_${Date.now()}`,
        startDate: scheduleData.startDate.toISOString().split('T')[0],
        endDate: scheduleData.endDate.toISOString().split('T')[0],
        playDays: scheduleData.selectedDays,
        timeSlots: scheduleData.timeSlots.map((slot: any) => slot.start),
        spotsPerLoop: 10,
        totalSpots: scheduleData.timeSlots.length * scheduleData.selectedDays.length * 30
      };

      setSelectedSites(prev => prev.map(site => 
        site.id === selectedSiteForSchedule.id 
          ? { ...site, schedules: [...site.schedules, newSchedule] }
          : site
      ));
      
      setSelectedSiteForSchedule(null);
    }
  };

  const handleFilterApply = (filterData: any) => {
    setFilters(filterData);
    // Apply filters to the site list
    console.log('Filters applied:', filterData);
  };

  const filteredSites = availableSites?.filter(site => 
    site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    site.location.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const totalEstimation = selectedSites.reduce((acc, site) => ({
    impressions: acc.impressions + site.impressions,
    uniqueReach: acc.uniqueReach + site.uniqueReach,
    totalPrice: acc.totalPrice + site.price,
    totalSpots: acc.totalSpots + site.schedules.reduce((sum, schedule) => sum + schedule.totalSpots, 0)
  }), { impressions: 0, uniqueReach: 0, totalPrice: 0, totalSpots: 0 });

  const handleSubmit = () => {
    const campaignPayload = {
      name: campaignData.name,
      dealType: "Campaign",
      duration: `${campaignData.startDate} - ${campaignData.endDate}`,
      status: "Draft",
      sites: selectedSites.length,
      budget: totalEstimation.totalPrice,
      impressions: totalEstimation.impressions
    };

    createCampaignMutation.mutate(campaignPayload);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{campaignData.name}</h1>
              <div className="text-sm text-gray-500 mt-1">Plan a Campaign Mode</div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline">Booking Draft</Badge>
              <Button variant="outline">Edit Campaign</Button>
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-auto">
          {/* Step 1: Campaign Details */}
          {currentStep === 1 && (
            <div className="p-6">
              <div className="max-w-4xl mx-auto">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Campaign Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <Label>Campaign Name</Label>
                        <Input
                          value={campaignData.name}
                          onChange={(e) => updateCampaignField("name", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Duration (Days: 30)</Label>
                        <div className="flex gap-2">
                          <Input
                            type="date"
                            value={campaignData.startDate}
                            onChange={(e) => updateCampaignField("startDate", e.target.value)}
                          />
                          <Input
                            type="date"
                            value={campaignData.endDate}
                            onChange={(e) => updateCampaignField("endDate", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Buyer Details
                      </h3>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <Label>Choose Buyer/Agency</Label>
                          <Select value={campaignData.buyerType} onValueChange={(value) => updateCampaignField("buyerType", value)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Direct Buyer">Direct Buyer</SelectItem>
                              <SelectItem value="Agency">Agency</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Buyer</Label>
                          <Input
                            value={campaignData.buyer}
                            onChange={(e) => updateCampaignField("buyer", e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 mt-4">
                        <div>
                          <Label>Agency (*)</Label>
                          <Input
                            value={campaignData.agency}
                            onChange={(e) => updateCampaignField("agency", e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Category</Label>
                          <Select value={campaignData.category} onValueChange={(value) => updateCampaignField("category", value)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Food & Drink">Food & Drink</SelectItem>
                              <SelectItem value="Technology">Technology</SelectItem>
                              <SelectItem value="Fashion">Fashion</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="mt-4">
                        <Label>Sub Category</Label>
                        <Select value={campaignData.subCategory} onValueChange={(value) => updateCampaignField("subCategory", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Italian Cuisine">Italian Cuisine</SelectItem>
                            <SelectItem value="Fast Food">Fast Food</SelectItem>
                            <SelectItem value="Coffee & Tea">Coffee & Tea</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="mt-4">
                        <Button variant="outline" onClick={addTargetAudience} className="flex items-center gap-2">
                          <Plus className="w-4 h-4" />
                          Add Target Audience (?)
                        </Button>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={() => setCurrentStep(2)}>
                        Find Sites
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Step 2: Site Selection */}
          {currentStep === 2 && (
            <div className="p-6">
              <div className="max-w-7xl mx-auto">
                {/* Estimation Header */}
                <Card className="mb-6">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Estimation</h3>
                      <Button onClick={() => setCurrentStep(3)}>Schedule</Button>
                    </div>
                    <div className="grid grid-cols-6 gap-4 mt-4">
                      <div>
                        <div className="text-sm text-gray-500">Impressions (?)</div>
                        <div className="font-semibold">{totalEstimation.impressions.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Unique Reach (?)</div>
                        <div className="font-semibold">{totalEstimation.uniqueReach.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">eCPM (?)</div>
                        <div className="font-semibold">MYR 1.35</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Avg Freq (?)</div>
                        <div className="font-semibold">10.50</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Total Spots (?)</div>
                        <div className="font-semibold">{totalEstimation.totalSpots.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Total Price (?)</div>
                        <div className="font-semibold">MYR {totalEstimation.totalPrice.toLocaleString()}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-12 gap-6">
                  {/* Sites List */}
                  <div className="col-span-7">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>Choose from {filteredSites.length} sites</CardTitle>
                          <div className="flex items-center gap-2">
                            <div className="relative">
                              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                              <Input
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 w-64"
                              />
                            </div>
                            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
                              <Filter className="w-4 h-4" />
                              Apply Filters
                            </Button>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">Billboards</Button>
                          <Button variant="ghost" size="sm">Networks</Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4 max-h-96 overflow-auto">
                          {filteredSites.map((site) => {
                            const isSelected = selectedSites.some(s => s.id === site.id);
                            return (
                              <div
                                key={site.id}
                                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                                  isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                                }`}
                                onClick={() => toggleSiteSelection(site)}
                              >
                                <div className="flex items-center gap-4">
                                  <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                                    <MapPin className="w-8 h-8 text-gray-400" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <Badge variant="secondary">{site.inventoryType?.toUpperCase() || 'BILLBOARD'}</Badge>
                                      <h4 className="font-medium">{site.name}</h4>
                                    </div>
                                    <div className="text-sm text-gray-600">{site.location}</div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-lg font-semibold">
                                      {Math.floor(Math.random() * 500000) + 100000}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {Math.floor(Math.random() * 200000) + 50000}
                                    </div>
                                    <div className="text-sm">{site.weeklyPrice || 'MYR 1,500'}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Map */}
                  <div className="col-span-5">
                    <Card className="h-full">
                      <CardContent className="p-0 relative">
                        <div className="h-96 bg-blue-100 rounded-lg flex items-center justify-center relative">
                          <div className="text-center">
                            <MapPin className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                            <p className="text-gray-600">Interactive Map View</p>
                            <p className="text-sm text-gray-500">Sites will be displayed here</p>
                          </div>
                          
                          {/* POI Search Overlay */}
                          {showPOISearch && (
                            <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg border max-w-xs">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium">Search POIs</h4>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setShowPOISearch(false)}
                                >
                                  ×
                                </Button>
                              </div>
                              <div className="space-y-2">
                                <Input placeholder="Search for cafes, malls..." className="text-sm" />
                                <div className="flex flex-wrap gap-1">
                                  <Badge variant="outline" className="text-xs">malls</Badge>
                                  <Badge variant="outline" className="text-xs">cafe</Badge>
                                </div>
                                <Button size="sm" className="w-full">Find POIs</Button>
                              </div>
                            </div>
                          )}
                          
                          {/* Map Controls */}
                          <div className="absolute bottom-4 right-4 flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setShowPOISearch(!showPOISearch)}
                            >
                              <Search className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm">+</Button>
                            <Button variant="outline" size="sm">-</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Schedule Configuration */}
          {currentStep === 3 && (
            <div className="p-6">
              <div className="max-w-6xl mx-auto">
                <Card>
                  <CardHeader>
                    <CardTitle>Schedule {selectedSites.length} Sites</CardTitle>
                    <div className="text-sm text-gray-500">
                      Configure scheduling for {selectedSites.filter(s => s.type === 'Digital').length} Digital Sites & {selectedSites.filter(s => s.type === 'Classic').length} Classic Sites
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-8">
                      {/* Digital Sites */}
                      {selectedSites.filter(s => s.type === 'Digital').length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">1</div>
                            Digital
                          </h3>
                          <div className="space-y-4">
                            {selectedSites.filter(s => s.type === 'Digital').map((site) => (
                              <div key={site.id} className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-4">
                                  <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gray-200 rounded"></div>
                                    <div>
                                      <Badge variant="secondary">DIGITAL</Badge>
                                      <div className="font-medium">{site.name}</div>
                                      <div className="text-sm text-gray-600">{site.location}</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm text-gray-500">Site Performance</div>
                                    <div className="text-sm">Impressions: {site.impressions.toLocaleString()}</div>
                                    <div className="text-sm">Unique Reach: {site.uniqueReach.toLocaleString()}</div>
                                  </div>
                                </div>
                                
                                <div className="space-y-2">
                                  {site.schedules.map((schedule) => (
                                    <div key={schedule.id} className="bg-gray-50 p-3 rounded flex items-center justify-between">
                                      <div>
                                        <div className="font-medium">Schedule 1</div>
                                        <div className="text-sm text-gray-600">
                                          {schedule.startDate} to {schedule.endDate}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                          Play days: {schedule.playDays.join(', ')}
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm">Edit</Button>
                                        <Button variant="outline" size="sm">Remove</Button>
                                      </div>
                                    </div>
                                  ))}
                                  
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => addScheduleToSite(site.id)}
                                    className="w-full"
                                  >
                                    Add Schedule
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Classic Sites */}
                      {selectedSites.filter(s => s.type === 'Classic').length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <div className="w-6 h-6 bg-gray-600 text-white rounded-full flex items-center justify-center text-sm">2</div>
                            Classic
                          </h3>
                          <div className="space-y-4">
                            {selectedSites.filter(s => s.type === 'Classic').map((site) => (
                              <div key={site.id} className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-4">
                                  <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gray-200 rounded"></div>
                                    <div>
                                      <Badge variant="outline">CLASSIC</Badge>
                                      <div className="font-medium">{site.name}</div>
                                      <div className="text-sm text-gray-600">{site.location}</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm text-gray-500">Site Performance</div>
                                    <div className="text-sm">Impressions: {site.impressions.toLocaleString()}</div>
                                    <div className="text-sm">Unique Reach: {site.uniqueReach.toLocaleString()}</div>
                                  </div>
                                </div>
                                
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => addScheduleToSite(site.id)}
                                  className="w-full"
                                >
                                  Add Schedule
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between mt-8">
                      <Button variant="outline" onClick={() => setCurrentStep(2)}>
                        Back to Site Selection
                      </Button>
                      <Button onClick={handleSubmit} disabled={createCampaignMutation.isPending}>
                        {createCampaignMutation.isPending ? "Creating..." : "Generate Proposal"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Schedule Dialog */}
        <ScheduleDialog
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          siteName={selectedSiteForSchedule?.name || ""}
          onSave={handleScheduleSave}
        />

        {/* Filter Dialog */}
        <FilterDialog
          open={showFilters}
          onOpenChange={setShowFilters}
          onApplyFilters={handleFilterApply}
        />
      </div>
    </div>
  );
}