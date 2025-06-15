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
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  // State management
  const [currentStep, setCurrentStep] = useState(1);
  const [campaignData, setCampaignData] = useState<CampaignData>({
    name: "",
    startDate: "",
    endDate: "",
    buyerType: "",
    buyer: "",
    agency: "",
    category: "",
    subCategory: "",
    targetAudience: []
  });

  const [selectedSites, setSelectedSites] = useState<SelectedSite[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'availability'>('map');
  const [availabilityZoom, setAvailabilityZoom] = useState<'hour' | 'day' | 'week' | 'month'>('day');
  const [showPOISearch, setShowPOISearch] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [selectedSiteForSchedule, setSelectedSiteForSchedule] = useState<Billboard | null>(null);
  const [agentModeDialogOpen, setAgentModeDialogOpen] = useState(false);
  const [proposalPreferences, setProposalPreferences] = useState<ProposalPreferences | null>(null);

  // Fetch billboards data
  const { data: billboards = [], isLoading } = useQuery<Billboard[]>({
    queryKey: ['/api/billboards'],
  });

  // Create campaign mutation
  const createCampaignMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create campaign');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Campaign created successfully!" });
      setLocation("/all-campaigns");
    },
    onError: () => {
      toast({ title: "Error creating campaign", variant: "destructive" });
    }
  });

  // Initialize Mapbox map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;
    if (!mapboxToken) {
      console.error('Mapbox token not found');
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [101.6869, 3.1390], // Kuala Lumpur, Malaysia
      zoom: 10
    });

    map.current.on('load', () => {
      // Add billboard markers
      billboards.forEach((billboard) => {
        if (billboard.latitude && billboard.longitude) {
          const isSelected = selectedSites.some(s => s.id === billboard.id);
          
          const el = document.createElement('div');
          el.className = `w-3 h-3 rounded-full border-2 border-white cursor-pointer ${
            isSelected ? 'bg-blue-600' : 'bg-red-500'
          }`;
          
          const popup = new mapboxgl.Popup({
            offset: 25,
            closeButton: false,
            closeOnClick: false
          }).setHTML(`
            <div class="p-2">
              <div class="font-medium">${billboard.name}</div>
              <div class="text-sm text-gray-600">${billboard.location}</div>
              <div class="text-sm font-medium">MYR ${billboard.weeklyPrice || '1,500'}</div>
            </div>
          `);

          const marker = new mapboxgl.Marker(el)
            .setLngLat([billboard.longitude, billboard.latitude])
            .setPopup(popup)
            .addTo(map.current!);

          el.addEventListener('click', () => {
            const existingSite = selectedSites.find(s => s.id === billboard.id);
            if (existingSite) {
              setSelectedSites(prev => prev.filter(s => s.id !== billboard.id));
            } else {
              toggleSiteSelection(billboard);
            }
          });
        }
      });
    });

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [billboards, selectedSites]);

  const filteredSites = billboards.filter(site =>
    site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    site.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSiteSelection = (site: Billboard) => {
    const existingSite = selectedSites.find(s => s.id === site.id);
    if (existingSite) {
      setSelectedSites(prev => prev.filter(s => s.id !== site.id));
    } else {
      const defaultSchedule: SiteSchedule = {
        id: Date.now().toString(),
        startDate: campaignData.startDate || "2025-07-01",
        endDate: campaignData.endDate || "2025-07-30", 
        playDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        timeSlots: ["09:00", "12:00", "15:00", "18:00"],
        spotsPerLoop: 10,
        totalSpots: 1000
      };

      const newSite: SelectedSite = {
        id: site.id,
        name: site.name,
        location: site.location,
        impressions: Math.floor(Math.random() * 1000000) + 500000,
        uniqueReach: Math.floor(Math.random() * 200000) + 100000,
        price: parseInt(site.weeklyPrice?.replace(/[^\d]/g, '') || '1500'),
        type: site.inventoryType?.includes('Digital') ? 'Digital' : 'Classic',
        schedules: [defaultSchedule]
      };
      setSelectedSites(prev => [...prev, newSite]);
    }
  };

  const handleSubmit = () => {
    if (!campaignData.name || selectedSites.length === 0) {
      toast({ title: "Please fill in campaign details and select sites", variant: "destructive" });
      return;
    }

    createCampaignMutation.mutate({
      ...campaignData,
      selectedSites
    });
  };

  const totalEstimation = {
    impressions: selectedSites.reduce((sum, site) => sum + site.impressions, 0),
    uniqueReach: selectedSites.reduce((sum, site) => sum + site.uniqueReach, 0),
    totalSpots: selectedSites.reduce((sum, site) => sum + (site.schedules[0]?.totalSpots || 0), 0),
    totalPrice: selectedSites.reduce((sum, site) => sum + site.price, 0)
  };

  const handleFilterApply = (filters: any) => {
    setShowFilters(false);
    toast({ title: "Filters applied successfully" });
  };

  const handleScheduleSave = (scheduleData: any) => {
    setShowScheduleDialog(false);
    toast({ title: "Schedule saved successfully" });
  };

  const handleAgentModePreferences = (preferences: ProposalPreferences) => {
    setProposalPreferences(preferences);
    setAgentModeDialogOpen(false);
    toast({ title: "Agent Mode preferences saved" });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64">
        {/* Header */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Plan a Campaign</h1>
              <p className="text-gray-600">Create and manage your advertising campaigns</p>
            </div>
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                currentStep === 1 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
              }`}>
                <div className="w-2 h-2 bg-current rounded-full"></div>
                Campaign Info
              </div>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                currentStep === 2 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
              }`}>
                <div className="w-2 h-2 bg-current rounded-full"></div>
                Select Sites
              </div>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                currentStep === 3 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
              }`}>
                <div className="w-2 h-2 bg-current rounded-full"></div>
                Schedule
              </div>
            </div>
          </div>
        </div>

        {/* Step 1: Campaign Information */}
        {currentStep === 1 && (
          <div className="p-6">
            <div className="max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle>Campaign Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="campaignName">Campaign Name *</Label>
                      <Input
                        id="campaignName"
                        value={campaignData.name}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter campaign name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="buyerType">Buyer Type *</Label>
                      <Select
                        value={campaignData.buyerType}
                        onValueChange={(value) => setCampaignData(prev => ({ ...prev, buyerType: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select buyer type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="direct">Direct</SelectItem>
                          <SelectItem value="agency">Agency</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Start Date *</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={campaignData.startDate}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, startDate: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endDate">End Date *</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={campaignData.endDate}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, endDate: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="buyer">Buyer</Label>
                      <Input
                        id="buyer"
                        value={campaignData.buyer}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, buyer: e.target.value }))}
                        placeholder="Enter buyer name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="agency">Agency</Label>
                      <Input
                        id="agency"
                        value={campaignData.agency}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, agency: e.target.value }))}
                        placeholder="Enter agency name"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={campaignData.category}
                        onValueChange={(value) => setCampaignData(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="automotive">Automotive</SelectItem>
                          <SelectItem value="technology">Technology</SelectItem>
                          <SelectItem value="retail">Retail</SelectItem>
                          <SelectItem value="food">Food & Beverage</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subCategory">Sub Category</Label>
                      <Input
                        id="subCategory"
                        value={campaignData.subCategory}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, subCategory: e.target.value }))}
                        placeholder="Enter sub category"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={() => setCurrentStep(2)}>
                      Next: Select Sites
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
            <div className="grid grid-cols-8 gap-6 h-[calc(100vh-200px)]">
              {/* Left Sidebar - Site List */}
              <div className="col-span-3">
                <Card className="h-full">
                  <CardHeader>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <CardTitle>Available Sites</CardTitle>
                        <Badge variant="secondary">{filteredSites.length} sites</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <Input
                            placeholder="Search sites..."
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

              {/* Right Side - Map/Availability View */}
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
                                  {['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'].map((day, i) => (
                                    <div key={day} className="text-sm font-medium">
                                      <div>{day}</div>
                                      <div className="text-gray-500">Jul {String(i + 1).padStart(2, '0')}</div>
                                    </div>
                                  ))}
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

            {/* Bottom Navigation */}
            <div className="flex justify-between items-center mt-6">
              <Button variant="outline" onClick={() => setCurrentStep(1)}>
                Back
              </Button>
              <div className="text-sm text-gray-600">
                {selectedSites.length} sites selected
              </div>
              <Button 
                onClick={() => setCurrentStep(3)}
                disabled={selectedSites.length === 0}
              >
                Next: Schedule
              </Button>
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

        {/* Dialogs */}
        <ScheduleDialog
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          siteName={selectedSiteForSchedule?.name || ""}
          onSave={handleScheduleSave}
          campaignStartDate={campaignData.startDate}
          campaignEndDate={campaignData.endDate}
        />

        <FilterDialog
          open={showFilters}
          onOpenChange={setShowFilters}
          onApplyFilters={handleFilterApply}
        />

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