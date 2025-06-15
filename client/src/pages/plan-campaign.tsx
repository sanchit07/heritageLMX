import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Calendar, 
  Users, 
  Target, 
  Filter, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Map, 
  Clock, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScheduleDialog } from "@/components/schedule-dialog";
import { FilterDialog } from "@/components/filter-dialog";
import { AgentModeDialog, ProposalPreferences } from "@/components/agent-mode-dialog";
import type { Billboard } from "@shared/schema";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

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
  const [scheduleStep, setScheduleStep] = useState(1); // 1: Digital, 2: Classic, 3: Done
  const [showFilters, setShowFilters] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [selectedSiteForSchedule, setSelectedSiteForSchedule] = useState<SelectedSite | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showPOISearch, setShowPOISearch] = useState(false);
  const [agentModeDialogOpen, setAgentModeDialogOpen] = useState(false);
  const [proposalPreferences, setProposalPreferences] = useState<ProposalPreferences | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'availability'>('map');
  const [availabilityZoom, setAvailabilityZoom] = useState<'hour' | 'day' | 'week' | 'month'>('day');
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  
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

  const [selectedSites, setSelectedSites] = useState<SelectedSite[]>([
    {
      id: 1,
      name: "Adworks Board",
      location: "Kuala Lumpur",
      impressions: 491400,
      uniqueReach: 168683,
      price: 1500,
      type: "Digital",
      schedules: []
    },
    {
      id: 2,
      name: "SOLOW - Screen A TEST",
      location: "Baja California",
      impressions: 2014029,
      uniqueReach: 187197,
      price: 7200,
      type: "Digital",
      schedules: []
    },
    {
      id: 3,
      name: "Demo - Static - Bus - 1",
      location: "Pulau Pinang",
      impressions: 3233261,
      uniqueReach: 371520,
      price: 5999,
      type: "Classic",
      schedules: []
    }
  ]);
  const [filters, setFilters] = useState({
    venueType: [],
    location: [],
    siteType: [],
    screenType: []
  });

  // Initialize selected sites with default schedules when moving to schedule step
  useEffect(() => {
    if (currentStep === 3 && selectedSites.length > 0) {
      setSelectedSites(prev => prev.map(site => {
        if (site.schedules.length === 0) {
          const defaultSchedule: SiteSchedule = {
            id: `default_${site.id}`,
            startDate: campaignData.startDate,
            endDate: campaignData.endDate,
            playDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            timeSlots: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'],
            spotsPerLoop: 10,
            totalSpots: 7200
          };
          return { ...site, schedules: [defaultSchedule] };
        }
        return site;
      }));
    }
  }, [currentStep, campaignData.startDate, campaignData.endDate]);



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

  const handleScheduleEdit = (siteId: number, scheduleId: string) => {
    const site = selectedSites.find(s => s.id === siteId);
    if (site) {
      setSelectedSiteForSchedule(site);
      setShowScheduleDialog(true);
    }
  };

  const handleScheduleRemove = (siteId: number, scheduleId: string) => {
    setSelectedSites(prev => prev.map(site => 
      site.id === siteId 
        ? { ...site, schedules: site.schedules.filter(s => s.id !== scheduleId) }
        : site
    ));
  };

  const handleFilterApply = (filterData: any) => {
    setFilters(filterData);
    // Apply filters to the site list
    console.log('Filters applied:', filterData);
  };

  const handleScheduleNext = () => {
    if (scheduleStep === 1 && selectedSites.filter(s => s.type === 'Classic').length > 0) {
      setScheduleStep(2); // Move to Classic Sites
    } else if (scheduleStep === 2) {
      setScheduleStep(3); // Move to Done
    } else {
      // If no classic sites, go directly to done or complete campaign
      handleSubmit();
    }
  };

  const handleSchedulePrevious = () => {
    if (scheduleStep === 2) {
      setScheduleStep(1); // Back to Digital Sites
    } else if (scheduleStep === 1) {
      setCurrentStep(2); // Back to Site Selection
    }
  };

  const filteredSites = availableSites?.filter(site => 
    site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    site.location.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Initialize Mapbox map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [101.6869, 3.1390], // Kuala Lumpur coordinates
      zoom: 10
    });

    // Add markers for filtered sites
    const addMarkers = () => {
      if (!map.current) return;

      // Use actual filtered sites data with coordinates
      const sitesWithCoordinates = filteredSites.map((site, index) => ({
        ...site,
        // Sample coordinates around Malaysia for demonstration
        coordinates: index === 0 ? [101.6869, 3.1390] : 
                    index === 1 ? [101.7077, 3.1319] :
                    index === 2 ? [100.3327, 5.4164] :
                    [101.7123 + (Math.random() - 0.5) * 0.1, 3.1427 + (Math.random() - 0.5) * 0.1]
      }));

      sitesWithCoordinates.forEach(site => {
        const isSelected = selectedSites.some(s => s.id === site.id);
        
        const el = document.createElement('div');
        el.className = 'marker';
        el.style.backgroundColor = isSelected ? '#dc2626' : site.inventoryType === 'Digital' ? '#2563eb' : '#6b7280';
        el.style.width = '12px';
        el.style.height = '12px';
        el.style.borderRadius = '50%';
        el.style.border = '2px solid white';
        el.style.cursor = 'pointer';
        el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';

        new mapboxgl.Marker(el)
          .setLngLat(site.coordinates as [number, number])
          .setPopup(
            new mapboxgl.Popup({ offset: 25 })
              .setHTML(`
                <div style="padding: 8px;">
                  <h3 style="margin: 0 0 4px 0; font-weight: bold;">${site.name}</h3>
                  <p style="margin: 0; color: #666; font-size: 12px;">${site.inventoryType || 'Billboard'}</p>
                  <p style="margin: 4px 0 0 0; color: #666; font-size: 11px;">${site.location}</p>
                </div>
              `)
          )
          .addTo(map.current!);
      });
    };

    map.current.on('load', addMarkers);

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [selectedSites, filteredSites]);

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
      agency: campaignData.agency,
      inventories: selectedSites.length,
      client: campaignData.buyer,
      bookingSource: "Platform",
      startDate: campaignData.startDate,
      endDate: campaignData.endDate,
      createdBy: "Current User",
      createdDate: new Date().toISOString().split('T')[0],
      status: "Draft"
    };

    createCampaignMutation.mutate(campaignPayload);
  };

  const handleGenerateProposal = () => {
    // Create campaign with proposal preferences matching schema
    const campaignWithProposal = {
      name: campaignData.name,
      dealType: "Campaign",
      agency: campaignData.agency,
      inventories: selectedSites.length,
      client: campaignData.buyer,
      bookingSource: "Platform",
      startDate: campaignData.startDate,
      endDate: campaignData.endDate,
      createdBy: "Current User",
      createdDate: new Date().toISOString().split('T')[0],
      status: "Draft"
    };

    // Generate proposal and navigate to review page
    createCampaignMutation.mutate(campaignWithProposal, {
      onSuccess: (newCampaign) => {
        toast({
          title: "Proposal Generated",
          description: "Campaign proposal has been generated successfully.",
        });
        setLocation(`/deals/proposal?id=${newCampaign.id}`);
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to generate proposal. Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  const handleAgentModePreferences = (preferences: ProposalPreferences) => {
    setProposalPreferences(preferences);
    toast({
      title: "Agent Mode Updated",
      description: "Proposal preferences have been saved.",
    });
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
                          <div className="flex items-center gap-2"></div>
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
                            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} size="sm">
                              <Filter className="w-4 h-4" />
                            </Button>
                            
                            {/* View Toggle Buttons */}
                            <div className="flex gap-1 border rounded-lg p-1">
                              <Button 
                                variant={viewMode === 'map' ? 'default' : 'ghost'} 
                                size="sm"
                                onClick={() => setViewMode('map')}
                                className="text-xs px-3"
                              >
                                <Map className="w-3 h-3 mr-1" />
                                Map
                              </Button>
                              <Button 
                                variant={viewMode === 'availability' ? 'default' : 'ghost'} 
                                size="sm"
                                onClick={() => setViewMode('availability')}
                                className="text-xs px-2"
                              >
                                <Calendar className="w-3 h-3 mr-1" />
                                Availability
                              </Button>
                            </div>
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

                  {/* Map/Availability View */}
                  <div className="col-span-5">
                    <Card className="h-full">
                      <CardContent className="p-0 relative">

                        {viewMode === 'map' ? (
                          <div 
                            ref={mapContainer} 
                            className="h-96 rounded-lg relative"
                            style={{ minHeight: '384px' }}
                          >
                            {/* POI Search Overlay */}
                            {showPOISearch && (
                              <div className="absolute top-16 right-4 bg-white p-4 rounded-lg shadow-lg border max-w-xs">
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
                        ) : (
                          <div className="fixed inset-0 bg-white z-50 overflow-hidden">
                            {/* Availability View Header */}
                            <div className="flex items-center justify-between p-4 border-b bg-white">
                              <div className="flex items-center gap-4">
                                <Button variant="ghost" size="sm" onClick={() => setViewMode('map')}>
                                  <ArrowLeft className="w-4 h-4 mr-2" />
                                  Back to Map
                                </Button>
                                <h2 className="text-lg font-semibold">Availability View</h2>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                {/* Zoom Controls */}
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-gray-600">Zoom:</span>
                                  <div className="flex gap-1 border rounded p-1">
                                    {(['hour', 'day', 'week', 'month'] as const).map((zoom) => (
                                      <Button 
                                        key={zoom}
                                        variant={availabilityZoom === zoom ? 'default' : 'ghost'} 
                                        size="sm"
                                        onClick={() => setAvailabilityZoom(zoom)}
                                        className="text-xs px-3 capitalize"
                                      >
                                        {zoom}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                                
                                {/* Navigation */}
                                <div className="flex items-center gap-2">
                                  <Button variant="outline" size="sm">
                                    <ChevronLeft className="w-4 h-4" />
                                  </Button>
                                  <span className="text-sm font-medium px-3">Jun 2025</span>
                                  <Button variant="outline" size="sm">
                                    <ChevronRight className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>

                            {/* Timeline Container */}
                            <div className="flex h-full">
                              {/* Left Sidebar - Inventory List */}
                              <div className="w-80 bg-gray-50 border-r overflow-y-auto">
                                <div className="p-4">
                                  <h3 className="font-medium mb-4">Selected Sites ({selectedSites.length})</h3>
                                  <div className="space-y-2">
                                    {filteredSites.map((site) => {
                                      const isSelected = selectedSites.some(s => s.id === site.id);
                                      return (
                                        <div 
                                          key={site.id} 
                                          className={`p-3 rounded border cursor-pointer ${
                                            isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:bg-gray-50'
                                          }`}
                                          onClick={() => toggleSiteSelection(site)}
                                        >
                                          <div className="flex items-center gap-2">
                                            <input 
                                              type="checkbox" 
                                              checked={isSelected}
                                              onChange={() => {}}
                                              className="rounded"
                                            />
                                            <div className="flex-1">
                                              <div className="font-medium text-sm">{site.name}</div>
                                              <div className="text-xs text-gray-500">{site.location}</div>
                                              <div className="text-xs text-gray-400">{site.inventoryType || 'Billboard'}</div>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>

                              {/* Right Timeline Area */}
                              <div className="flex-1 overflow-hidden">
                                <div className="h-full flex flex-col">
                                  {/* Timeline Header */}
                                  <div className="bg-white border-b p-4">
                                    <div className="grid grid-cols-7 gap-4 text-center">
                                      <div className="text-sm font-medium">
                                        <div>Tue</div>
                                        <div className="text-gray-500">Jul 01</div>
                                      </div>
                                      <div className="text-sm font-medium">
                                        <div>Wed</div>
                                        <div className="text-gray-500">Jul 02</div>
                                      </div>
                                      <div className="text-sm font-medium">
                                        <div>Thu</div>
                                        <div className="text-gray-500">Jul 03</div>
                                      </div>
                                      <div className="text-sm font-medium">
                                        <div>Fri</div>
                                        <div className="text-gray-500">Jul 04</div>
                                      </div>
                                      <div className="text-sm font-medium">
                                        <div>Sat</div>
                                        <div className="text-gray-500">Jul 05</div>
                                      </div>
                                      <div className="text-sm font-medium">
                                        <div>Sun</div>
                                        <div className="text-gray-500">Jul 06</div>
                                      </div>
                                      <div className="text-sm font-medium">
                                        <div>Mon</div>
                                        <div className="text-gray-500">Jul 07</div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Timeline Content */}
                                  <div className="flex-1 overflow-y-auto">
                                    <div className="space-y-1">
                                      {filteredSites.map((site, siteIndex) => {
                                        const isSelected = selectedSites.some(s => s.id === site.id);
                                        return (
                                          <div 
                                            key={site.id} 
                                            className={`grid grid-cols-7 gap-4 p-4 border-b hover:bg-gray-50 ${
                                              isSelected ? 'bg-blue-50' : ''
                                            }`}
                                          >
                                            {Array.from({ length: 7 }, (_, dayIndex) => {
                                              // Generate availability based on site index and day
                                              const hasBooking = (siteIndex + dayIndex) % 3 === 0;
                                              const isPending = (siteIndex + dayIndex) % 5 === 0;
                                              
                                              return (
                                                <div key={dayIndex} className="relative h-12 bg-gray-100 rounded">
                                                  {hasBooking && (
                                                    <div 
                                                      className={`absolute inset-0 rounded text-white text-xs flex items-center justify-center font-medium ${
                                                        isPending ? 'bg-yellow-500' : 'bg-red-500'
                                                      }`}
                                                    >
                                                      {isPending ? 'Hold' : 'Booked'}
                                                    </div>
                                                  )}
                                                  {!hasBooking && (
                                                    <div className="absolute inset-0 bg-green-500 rounded text-white text-xs flex items-center justify-center font-medium">
                                                      Available
                                                    </div>
                                                  )}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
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
              <div className="max-w-7xl mx-auto">
                {/* Estimation Header */}
                <div className="bg-white rounded-lg border mb-6 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Estimation</h3>
                    <div className="flex gap-3">
                      <Button variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
                        Edit Campaign
                      </Button>
                      <Button className="bg-blue-600 hover:bg-blue-700">
                        Generate Proposal
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-6 gap-8 text-center">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Impressions (?)</div>
                      <div className="text-lg font-bold">92,980,482</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Unique Reach (?)</div>
                      <div className="text-lg font-bold">1,152,660</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">eCPM (?)</div>
                      <div className="text-lg font-bold">USD 5.46</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Avg Freq (?)</div>
                      <div className="text-lg font-bold">80.67</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Total Spots (?)</div>
                      <div className="text-lg font-bold">44,712</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Total Price (?)</div>
                      <div className="text-lg font-bold">USD 507,427</div>
                    </div>
                  </div>
                </div>

                {/* Schedule 2 Digital Sites */}
                <div className="bg-white rounded-lg border mb-6 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Schedule 2 Digital Sites</h2>
                  </div>
                  
                  {/* Digital Site Progress */}
                  <div className="flex items-center gap-8 mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
                        1
                      </div>
                      <span className="text-blue-600 font-medium">Digital Site</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-medium">
                        2
                      </div>
                      <span className="text-gray-600">Done</span>
                    </div>
                    <div className="ml-auto">
                      <Button className="bg-blue-600 hover:bg-blue-700">
                        Next
                      </Button>
                    </div>
                  </div>

                  {/* Digital Sites */}
                  <div className="space-y-8">
                    {/* First Digital Site */}
                    <div className="border rounded-lg bg-white">
                      {/* Site Header */}
                      <div className="flex items-center justify-between p-6 border-b">
                        <div className="flex items-center gap-4">
                          <img src="/api/placeholder/60/40" alt="Billboard" className="w-15 h-10 rounded bg-gray-200" />
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className="bg-orange-100 text-orange-800 text-xs">DAYLIGHT</Badge>
                              <span className="font-medium">#1001 Hudson/Fre...</span>
                            </div>
                            <div className="text-sm text-gray-500">New York</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-7 gap-6 text-center text-xs">
                          <div>
                            <div className="text-gray-500 mb-1">Site ID</div>
                            <div className="font-medium">1</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Site Location</div>
                            <div className="font-medium">New York</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Mode Of Operation</div>
                            <div className="font-medium">Loop Based</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Spots Per Loop</div>
                            <div className="font-medium">📱🔊 83</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Spots Per Hour</div>
                            <div className="font-medium">📱🔊 83</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Creative Duration</div>
                            <div className="font-medium">10</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Total Price</div>
                            <div className="font-medium">USD 83,208 ⬇</div>
                          </div>
                        </div>
                      </div>

                      {/* Site Performance */}
                      <div className="p-6 bg-gray-50 border-b">
                        <div className="text-sm font-medium mb-3">Site Performance</div>
                        <div className="grid grid-cols-4 gap-8 text-sm">
                          <div>
                            <div className="text-gray-500 mb-1">Impressions (?)</div>
                            <div className="font-semibold">18,386,322</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Unique Reach (?)</div>
                            <div className="font-semibold">950,843</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Avg Frequency (?)</div>
                            <div className="font-semibold">19.34</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">eCPM (?)</div>
                            <div className="font-semibold">5.07</div>
                          </div>
                        </div>
                        
                        <div className="flex justify-end mt-4">
                          <Button variant="outline" className="text-blue-600 border-blue-600">
                            Add Schedule
                          </Button>
                        </div>
                      </div>

                      {/* Schedules */}
                      <div className="p-6">
                        <div className="space-y-4">
                          {/* Schedule 1 */}
                          <div className="flex items-center justify-between py-3 border-b">
                            <div className="flex-1">
                              <div className="font-medium mb-1">Schedule 1</div>
                              <div className="text-sm text-gray-600 mb-2">Jul 01, 2025 to Jul 30, 2025</div>
                              <div className="text-sm text-gray-600">Play Days: M, T, W, T, F, S, S</div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm" className="text-blue-600">Edit</Button>
                              <Button variant="ghost" size="sm" className="text-red-600">Remove</Button>
                            </div>
                          </div>
                          
                          {/* Timeline Bar */}
                          <div className="h-8 bg-gray-100 rounded-lg relative overflow-hidden">
                            <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-blue-200 to-blue-400 rounded-lg flex items-center justify-center text-xs text-white font-medium">
                              SOV 100%
                            </div>
                            <div className="absolute top-0 left-0 h-2 w-full bg-gray-200 flex">
                              {Array.from({length: 24}, (_, i) => (
                                <div key={i} className="flex-1 border-r border-gray-300 last:border-r-0"></div>
                              ))}
                            </div>
                          </div>
                          
                          <div className="text-xs text-gray-500 flex justify-between">
                            <span>00:00 01:00 02:00 03:00 04:00 05:00 06:00 07:00 08:00 09:00 10:00 11:00 12:00 13:00 14:00 15:00 16:00 17:00 18:00 19:00 20:00 21:00 22:00 23:00</span>
                          </div>

                          {/* Schedule 2 */}
                          <div className="flex items-center justify-between py-3 border-b">
                            <div className="flex-1">
                              <div className="font-medium mb-1">Schedule 2</div>
                              <div className="text-sm text-gray-600 mb-2">Jul 01, 2025 to Jul 07, 2025</div>
                              <div className="text-sm text-gray-600">Play Days: M, T, W, T, F, S, S</div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm" className="text-blue-600">Edit</Button>
                              <Button variant="ghost" size="sm" className="text-red-600">Remove</Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Second Digital Site */}
                    <div className="border rounded-lg bg-white">
                      {/* Site Header */}
                      <div className="flex items-center justify-between p-6 border-b">
                        <div className="flex items-center gap-4">
                          <img src="/api/placeholder/60/40" alt="Billboard" className="w-15 h-10 rounded bg-gray-200" />
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className="bg-orange-100 text-orange-800 text-xs">DAYLIGHT</Badge>
                              <span className="font-medium">#1052-A Times Square - 4</span>
                            </div>
                            <div className="text-sm text-gray-500">New York</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-7 gap-6 text-center text-xs">
                          <div>
                            <div className="text-gray-500 mb-1">Site ID</div>
                            <div className="font-medium">1</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Site Location</div>
                            <div className="font-medium">New York</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Mode Of Operation</div>
                            <div className="font-medium">Loop Based</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Spots Per Loop</div>
                            <div className="font-medium">📱🔊 24</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Spots Per Hour</div>
                            <div className="font-medium">📱🔊 24</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Creative Duration</div>
                            <div className="font-medium">10</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Total Price</div>
                            <div className="font-medium">USD 414,219 ⬇</div>
                          </div>
                        </div>
                      </div>

                      {/* Site Performance */}
                      <div className="p-6 bg-gray-50 border-b">
                        <div className="text-sm font-medium mb-3">Site Performance</div>
                        <div className="grid grid-cols-4 gap-8 text-sm">
                          <div>
                            <div className="text-gray-500 mb-1">Impressions (?)</div>
                            <div className="font-semibold">74,594,160</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Unique Reach (?)</div>
                            <div className="font-semibold">1,152,389</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">Avg Frequency (?)</div>
                            <div className="font-semibold">64.73</div>
                          </div>
                          <div>
                            <div className="text-gray-500 mb-1">eCPM (?)</div>
                            <div className="font-semibold">5.55</div>
                          </div>
                        </div>
                        
                        <div className="flex justify-end mt-4">
                          <Button variant="outline" className="text-blue-600 border-blue-600">
                            Add Schedule
                          </Button>
                        </div>
                      </div>

                      {/* Schedules */}
                      <div className="p-6">
                        <div className="space-y-4">
                          {/* Schedule 1 */}
                          <div className="flex items-center justify-between py-3">
                            <div className="flex-1">
                              <div className="font-medium mb-1">Schedule 1</div>
                              <div className="text-sm text-gray-600 mb-2">Jul 01, 2025 to Jul 30, 2025</div>
                              <div className="text-sm text-gray-600">Play Days: M, T, W, T, F, S, S</div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm" className="text-blue-600">Edit</Button>
                              <Button variant="ghost" size="sm" className="text-red-600">Remove</Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        {/* Schedule Dialog */}
        <ScheduleDialog
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          siteName={selectedSiteForSchedule?.name || ""}
          onSave={handleScheduleSave}
          campaignStartDate={campaignData.startDate}
          campaignEndDate={campaignData.endDate}
        />

        {/* Filter Dialog */}
        <FilterDialog
          open={showFilters}
          onOpenChange={setShowFilters}
          onApplyFilters={handleFilterApply}
        />

        {/* Agent Mode Dialog */}
        <AgentModeDialog
          open={agentModeDialogOpen}
          onOpenChange={setAgentModeDialogOpen}
          onSave={handleAgentModePreferences}
          currentPreferences={proposalPreferences || undefined}
        />
      </div>
    </div>
  );
}