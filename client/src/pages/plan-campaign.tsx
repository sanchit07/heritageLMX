import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { ScheduleDialog } from "@/components/schedule-dialog";
import { FilterDialog } from "@/components/filter-dialog";
import { AgentModeDialog, ProposalPreferences } from "@/components/agent-mode-dialog";
import { SOVConflictDialog } from "@/components/sov-conflict-dialog";
import type { Billboard } from "@shared/schema";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Helper function to format dates consistently
const formatDate = (dateString: string) => {
  try {
    // Handle both ISO date strings and regular date strings
    const date = dateString.includes('T') ? parseISO(dateString) : new Date(dateString);
    return format(date, 'MMM dd, yyyy');
  } catch (error) {
    return dateString; // Fallback to original string if parsing fails
  }
};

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
  isRoadblock: boolean;
  roadblockDurationMinutes: number;
  roadblockMaxDuration: number;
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
  isRoadblock?: boolean;
  roadblockGroupId?: string;
  roadblockDurationMinutes?: number; // Duration for this roadblock schedule
  roadblockStartTime?: string; // HH:MM format
  roadblockEndTime?: string; // HH:MM format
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
  const [roadblockModeEnabled, setRoadblockModeEnabled] = useState(false);
  const [roadblockGroupCounter, setRoadblockGroupCounter] = useState(1);
  const [sovConflictData, setSovConflictData] = useState<any>(null);
  const [showConflictDialog, setShowConflictDialog] = useState(false);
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
    targetAudience: [],
    isRoadblock: false,
    roadblockDurationMinutes: 60, // Default 1 hour
    roadblockMaxDuration: 480 // 8 hours max
  });

  // Mock existing bookings data for SOV conflict detection
  const [existingBookings] = useState<Record<number, Array<{
    id: string;
    campaignName: string;
    startDate: string;
    endDate: string;
    timeSlots: string[];
    days: string[];
    sovPercentage: number;
    status: 'confirmed' | 'pending';
  }>>>({
    1: [ // Digital LED Times Square
      {
        id: 'CAMP-001',
        campaignName: 'Nike Summer Collection',
        startDate: '2025-06-01',
        endDate: '2025-06-30',
        timeSlots: ['06:00', '07:00', '08:00', '09:00', '10:00'],
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        sovPercentage: 45,
        status: 'confirmed'
      },
      {
        id: 'CAMP-002',
        campaignName: 'McDonald\'s Breakfast Promo',
        startDate: '2025-06-15',
        endDate: '2025-07-15',
        timeSlots: ['06:00', '07:00', '08:00'],
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        sovPercentage: 35,
        status: 'confirmed'
      }
    ],
    2: [ // Digital Billboard Central
      {
        id: 'CAMP-003',
        campaignName: 'Samsung Galaxy Launch',
        startDate: '2025-06-05',
        endDate: '2025-07-05',
        timeSlots: ['18:00', '19:00', '20:00', '21:00'],
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        sovPercentage: 50,
        status: 'confirmed'
      }
    ],
    3: [ // LED Screen Mall Entrance
      {
        id: 'CAMP-004',
        campaignName: 'Coca-Cola Summer Campaign',
        startDate: '2025-06-10',
        endDate: '2025-08-10',
        timeSlots: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
        days: ['Saturday', 'Sunday'],
        sovPercentage: 60,
        status: 'confirmed'
      }
    ]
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
        totalSpots: scheduleData.timeSlots.length * scheduleData.selectedDays.length * 30,
        // Add roadblock properties if roadblock mode is enabled
        ...(roadblockModeEnabled && {
          isRoadblock: true,
          roadblockGroupId: `RB-GROUP-${roadblockGroupCounter}`
        })
      };

      setSelectedSites(prev => prev.map(site => 
        site.id === selectedSiteForSchedule.id 
          ? { ...site, schedules: [...site.schedules, newSchedule] }
          : site
      ));
      
      // Increment roadblock group counter for next group if this is the first roadblock schedule
      if (roadblockModeEnabled) {
        const totalRoadblockSchedules = selectedSites.flatMap(s => s.schedules).filter(sch => sch.isRoadblock).length;
        if (totalRoadblockSchedules === 0) {
          setRoadblockGroupCounter(prev => prev + 1);
        }
      }
      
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

  const getRoadblockGroups = () => {
    const groups: { [key: string]: { id: string; sites: any[]; timeSlots: string[] } } = {};
    
    selectedSites.forEach(site => {
      site.schedules.forEach(schedule => {
        if (schedule.isRoadblock && schedule.roadblockGroupId) {
          if (!groups[schedule.roadblockGroupId]) {
            groups[schedule.roadblockGroupId] = {
              id: schedule.roadblockGroupId,
              sites: [],
              timeSlots: []
            };
          }
          
          const group = groups[schedule.roadblockGroupId];
          group.sites.push(site);
          group.timeSlots.push(...schedule.timeSlots);
        }
      });
    });
    
    return Object.values(groups);
  };

  // SOV conflict detection function
  const detectSOVConflicts = (siteId: number, proposedSchedule: {
    startDate: string;
    endDate: string;
    timeSlots: string[];
    days: string[];
    requestedSOV: number;
  }) => {
    const siteBookings = existingBookings[siteId] || [];
    const conflicts = [];
    const affectedCampaigns = [];
    
    // Calculate overlapping periods and time slots
    for (const booking of siteBookings) {
      const bookingStart = new Date(booking.startDate);
      const bookingEnd = new Date(booking.endDate);
      const proposedStart = new Date(proposedSchedule.startDate);
      const proposedEnd = new Date(proposedSchedule.endDate);
      
      // Check date overlap
      const hasDateOverlap = bookingStart <= proposedEnd && bookingEnd >= proposedStart;
      
      if (hasDateOverlap) {
        // Check day overlap
        const hasDayOverlap = booking.days.some(day => proposedSchedule.days.includes(day));
        
        if (hasDayOverlap) {
          // Check time slot overlap
          const hasTimeOverlap = booking.timeSlots.some(slot => proposedSchedule.timeSlots.includes(slot));
          
          if (hasTimeOverlap) {
            affectedCampaigns.push(booking);
          }
        }
      }
    }
    
    // Calculate total SOV for overlapping periods
    const totalExistingSOV = affectedCampaigns.reduce((sum, campaign) => sum + campaign.sovPercentage, 0);
    const totalProposedSOV = totalExistingSOV + proposedSchedule.requestedSOV;
    const availableSOV = 100 - totalExistingSOV;
    
    const hasConflict = totalProposedSOV > 100;
    
    return {
      hasConflict,
      totalExistingSOV,
      availableSOV,
      requestedSOV: proposedSchedule.requestedSOV,
      excessSOV: Math.max(0, totalProposedSOV - 100),
      affectedCampaigns,
      canProceedWithRoadblock: hasConflict,
      suggestions: hasConflict ? [
        `Reduce requested SOV to ${availableSOV}% or less`,
        'Adjust time slots to avoid conflicts',
        'Choose different days',
        'Enable roadblock to override existing bookings'
      ] : []
    };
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
      isRoadblock: campaignData.isRoadblock,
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

                      {/* Roadblock Toggle */}
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <Label className="text-base font-medium">Roadblock Campaign</Label>
                            <p className="text-sm text-gray-600 mt-1">
                              Enable for synchronized ad play across multiple inventories at the same time
                            </p>
                          </div>
                          <Switch
                            checked={campaignData.isRoadblock}
                            onCheckedChange={(checked) => updateCampaignField("isRoadblock", checked)}
                          />
                        </div>
                        {campaignData.isRoadblock && (
                          <div className="mt-4 space-y-4">
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                              <div className="text-sm text-blue-700">
                                🚧 Roadblock mode enabled. Configure duration constraints below.
                              </div>
                            </div>
                            
                            {/* Duration Configuration */}
                            <div className="space-y-3">
                              <Label className="text-sm font-medium">Roadblock Duration per Day</Label>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label className="text-xs text-gray-600">Duration (1 min - 8 hours)</Label>
                                  <div className="flex items-center space-x-2 mt-1">
                                    <Input
                                      type="number"
                                      min="1"
                                      max="480"
                                      value={campaignData.roadblockDurationMinutes}
                                      onChange={(e) => {
                                        const minutes = Math.max(1, Math.min(480, parseInt(e.target.value) || 1));
                                        updateCampaignField("roadblockDurationMinutes", minutes);
                                      }}
                                      className="text-center"
                                    />
                                    <span className="text-sm text-gray-500">minutes</span>
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-xs text-gray-600">Display Format</Label>
                                  <div className="mt-1 p-2 bg-gray-50 rounded text-center text-sm font-medium">
                                    {Math.floor(campaignData.roadblockDurationMinutes / 60) > 0 
                                      ? `${Math.floor(campaignData.roadblockDurationMinutes / 60)}h ${campaignData.roadblockDurationMinutes % 60}m`
                                      : `${campaignData.roadblockDurationMinutes}m`
                                    }
                                  </div>
                                </div>
                              </div>
                              
                              {/* Quick Duration Presets */}
                              <div>
                                <Label className="text-xs text-gray-600">Quick Presets</Label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {[15, 30, 60, 120, 240, 480].map((preset) => (
                                    <button
                                      key={preset}
                                      onClick={() => updateCampaignField("roadblockDurationMinutes", preset)}
                                      className={`px-2 py-1 text-xs rounded border ${
                                        campaignData.roadblockDurationMinutes === preset
                                          ? "bg-blue-500 text-white border-blue-500"
                                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                      }`}
                                    >
                                      {preset >= 60 ? `${preset / 60}h` : `${preset}m`}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              
                              {/* Duration Warning */}
                              {campaignData.roadblockDurationMinutes > 240 && (
                                <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-700">
                                  ⚠️ Long duration roadblocks may impact inventory availability and pricing
                                </div>
                              )}
                            </div>
                          </div>
                        )}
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
                <Card className="mb-6">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Estimation</h3>
                      <Button onClick={handleSubmit} disabled={createCampaignMutation.isPending}>
                        {createCampaignMutation.isPending ? "Creating..." : "Generate Proposal"}
                      </Button>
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
                        <div className="font-semibold">MYR 2.52</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Avg Freq (?)</div>
                        <div className="font-semibold">7.89</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Total Spots (?)</div>
                        <div className="font-semibold">{totalEstimation.totalSpots.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Total Price (?)</div>
                        <div className="font-semibold">MYR {Math.round(totalEstimation.totalPrice * 0.8).toLocaleString()}</div>
                      </div>
                    </div>
                    
                    {/* Roadblock Groups Summary */}
                    {roadblockModeEnabled && getRoadblockGroups().length > 0 && (
                      <div className="mt-4 pt-4 border-t">
                        <h4 className="font-medium mb-2">Roadblock Groups</h4>
                        <div className="space-y-2">
                          {getRoadblockGroups().map(group => (
                            <div key={group.id} className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
                              <div className="flex items-center justify-between">
                                <div className="text-sm font-medium text-blue-800">
                                  🚧 Group {group.id} ({group.sites.length} sites)
                                </div>
                                <div className="text-xs text-blue-600">
                                  {group.timeSlots.join(', ')}
                                </div>
                              </div>
                              <div className="text-xs text-blue-600 mt-1">
                                Sites: {group.sites.map(s => s.name).join(', ')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-4 pt-4 border-t">
                      <h4 className="font-medium mb-2">Overhead expense</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-500">Production Cost (?)</div>
                          <div className="font-semibold">MYR 0</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Installation Cost (?)</div>
                          <div className="font-semibold">MYR 0</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="text-sm text-gray-600">Requires agency/client approval</div>
                        <div className="text-sm text-gray-600">Activate Agent Mode</div>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked readOnly />
                          <span className="text-sm">Production Cost</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked readOnly />
                          <span className="text-sm">Installation Cost</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Schedule Progress Steps */}
                <div className="bg-white rounded-lg border mb-6 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">
                      Schedule {selectedSites.filter(s => s.type === 'Digital').length} Digital Sites & {selectedSites.filter(s => s.type === 'Classic').length} Classic Site
                    </h2>
                    <Button 
                      variant="outline" 
                      onClick={() => setAgentModeDialogOpen(true)}
                      className="border-blue-600 text-blue-600 hover:bg-blue-50"
                    >
                      Agent Mode
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-8 mb-8">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        scheduleStep === 1 ? 'bg-blue-600 text-white' : scheduleStep > 1 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
                      }`}>
                        {scheduleStep > 1 ? '✓' : '1'}
                      </div>
                      <span className={scheduleStep === 1 ? 'text-blue-600 font-medium' : 'text-gray-600'}>Digital Site</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        scheduleStep === 2 ? 'bg-blue-600 text-white' : scheduleStep > 2 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
                      }`}>
                        {scheduleStep > 2 ? '✓' : '2'}
                      </div>
                      <span className={scheduleStep === 2 ? 'text-blue-600 font-medium' : 'text-gray-600'}>Classic Site</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        scheduleStep === 3 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
                      }`}>
                        3
                      </div>
                      <span className={scheduleStep === 3 ? 'text-blue-600 font-medium' : 'text-gray-600'}>Done</span>
                    </div>
                    <div className="ml-auto flex gap-2">
                      {scheduleStep > 1 && (
                        <Button variant="outline" onClick={handleSchedulePrevious}>
                          Previous
                        </Button>
                      )}
                      <Button 
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={scheduleStep === 3 ? () => handleGenerateProposal() : handleScheduleNext}
                      >
                        {scheduleStep === 3 ? 'Generate Proposal' : 'Next'}
                      </Button>
                    </div>
                  </div>

                  {/* Digital Sites Section */}
                  {scheduleStep === 1 && (
                    <div className="mb-8">
                      {/* Roadblock Toggle - Only show when enabled */}
                      {roadblockModeEnabled && (
                        <div className="flex items-center gap-2 mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                          <input
                            type="checkbox"
                            checked={roadblockModeEnabled}
                            onChange={(e) => setRoadblockModeEnabled(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label className="text-sm text-orange-800 font-medium">🚧 Roadblock Mode - Override existing bookings</label>
                        </div>
                      )}
                      
                      <h3 className="text-lg font-semibold mb-4">Digital</h3>
                    
                    <div className="space-y-6">
                      {selectedSites.filter(s => s.type === 'Digital').map((site, siteIndex) => (
                        <div key={site.id} className="border rounded-lg">
                          {/* Site Header */}
                          <div className="p-4 border-b">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-12 bg-gray-200 rounded"></div>
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">BILLBOARD</Badge>
                                    <span className="font-medium">{site.name}</span>
                                  </div>
                                  <div className="text-sm text-gray-600">{site.location}</div>
                                </div>
                              </div>
                              <div className="grid grid-cols-6 gap-8 text-center text-sm">
                                <div>
                                  <div className="text-gray-500">Site Location</div>
                                  <div className="font-medium">{site.location.split(',')[0]}</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Mode Of Operation</div>
                                  <div className="font-medium">Spot Based</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Spots Per Loop(s)</div>
                                  <div className="font-medium">10</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Spots Per Hour(s)</div>
                                  <div className="font-medium">10</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Creative Duration(s)</div>
                                  <div className="font-medium">10</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Total Price(s)</div>
                                  <div className="font-medium">MYR 0</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Site Performance */}
                          <div className="p-4 bg-gray-50">
                            <div className="text-sm font-medium mb-2">Site Performance</div>
                            <div className="grid grid-cols-4 gap-8 text-sm">
                              <div>
                                <div className="text-gray-500">Impressions (?)</div>
                                <div className="font-medium">{site.impressions.toLocaleString()}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Unique Reach (?)</div>
                                <div className="font-medium">{site.uniqueReach.toLocaleString()}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Avg Frequency (?)</div>
                                <div className="font-medium">2.91</div>
                              </div>
                              <div>
                                <div className="text-gray-500">eCPM (?)</div>
                                <div className="font-medium">Not disclosed</div>
                              </div>
                            </div>
                          </div>

                          {/* Schedules */}
                          <div className="p-4">
                            {site.schedules.length > 0 ? (
                              <div className="space-y-4">
                                {site.schedules.map((schedule, scheduleIndex) => (
                                  <div key={schedule.id} className="bg-gray-50 p-4 rounded">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="font-medium">Schedule {scheduleIndex + 1}</div>
                                      <div className="flex items-center gap-2">
                                        <Button 
                                          variant="outline" 
                                          size="sm"
                                          onClick={() => handleScheduleEdit(site.id, schedule.id)}
                                        >
                                          Edit
                                        </Button>
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          className="text-red-600"
                                          onClick={() => handleScheduleRemove(site.id, schedule.id)}
                                        >
                                          Remove
                                        </Button>
                                      </div>
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      <Calendar className="w-4 h-4 inline mr-1" />
                                      {formatDate(schedule.startDate)} to {formatDate(schedule.endDate)}
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      Play days: {schedule.playDays.join(', ')}
                                    </div>
                                    {schedule.isRoadblock && (
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200">
                                          🚧 Roadblock - Group {schedule.roadblockGroupId}
                                        </Badge>
                                        {schedule.roadblockDurationMinutes && (
                                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                            {Math.floor(schedule.roadblockDurationMinutes / 60) > 0 
                                              ? `${Math.floor(schedule.roadblockDurationMinutes / 60)}h ${schedule.roadblockDurationMinutes % 60}m`
                                              : `${schedule.roadblockDurationMinutes}m`
                                            }
                                          </Badge>
                                        )}
                                        {schedule.roadblockStartTime && schedule.roadblockEndTime && (
                                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                            {schedule.roadblockStartTime} - {schedule.roadblockEndTime}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                    {/* Enhanced Schedule visualization */}
                                    <div className="mt-4">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium text-gray-700">Time Slots</span>
                                        <span className="text-xs text-gray-500">
                                          {schedule.timeSlots.length} hours selected
                                        </span>
                                      </div>
                                      
                                      {/* Time blocks organized by periods */}
                                      <div className="space-y-3">
                                        {[
                                          { label: 'Morning', hours: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00'], color: 'bg-amber-100 border-amber-300' },
                                          { label: 'Afternoon', hours: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00'], color: 'bg-blue-100 border-blue-300' },
                                          { label: 'Evening', hours: ['18:00', '19:00', '20:00', '21:00', '22:00', '23:00'], color: 'bg-purple-100 border-purple-300' },
                                          { label: 'Late Night', hours: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00'], color: 'bg-gray-100 border-gray-300' }
                                        ].map(period => {
                                          const selectedInPeriod = period.hours.filter(hour => schedule.timeSlots.includes(hour));
                                          if (selectedInPeriod.length === 0) return null;
                                          
                                          return (
                                            <div key={period.label} className={`p-3 rounded-lg border ${period.color}`}>
                                              <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium text-gray-700">{period.label}</span>
                                                <span className="text-xs text-gray-600">
                                                  {selectedInPeriod.length} slot{selectedInPeriod.length > 1 ? 's' : ''}
                                                </span>
                                              </div>
                                              <div className="flex flex-wrap gap-1">
                                                {selectedInPeriod.map(hour => (
                                                  <span 
                                                    key={hour}
                                                    className="inline-flex items-center px-2 py-1 text-xs font-medium bg-white border rounded shadow-sm"
                                                  >
                                                    {hour}
                                                  </span>
                                                ))}
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                      
                                      {/* Quick visual timeline */}
                                      <div className="mt-3 p-2 bg-gray-50 rounded">
                                        <div className="text-xs text-gray-500 mb-1">24-Hour Timeline</div>
                                        <div className="flex">
                                          {Array.from({ length: 24 }, (_, i) => {
                                            const hour = `${i.toString().padStart(2, '0')}:00`;
                                            const isSelected = schedule.timeSlots.includes(hour);
                                            return (
                                              <div
                                                key={i}
                                                className={`flex-1 h-2 ${
                                                  isSelected ? 'bg-blue-500' : 'bg-gray-200'
                                                } ${i > 0 ? 'ml-px' : ''} ${
                                                  i === 0 ? 'rounded-l' : i === 23 ? 'rounded-r' : ''
                                                }`}
                                                title={hour}
                                              />
                                            );
                                          })}
                                        </div>
                                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                                          <span>12AM</span>
                                          <span>6AM</span>
                                          <span>12PM</span>
                                          <span>6PM</span>
                                          <span>11PM</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-4">
                                <div className="text-gray-500 mb-2">No schedules configured</div>
                              </div>
                            )}
                            
                            <div className="text-right mt-4">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => addScheduleToSite(site.id)}
                                className="text-blue-600"
                              >
                                Add Schedule
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    </div>
                  )}

                  {/* Classic Sites Section */}
                  {scheduleStep === 2 && selectedSites.filter(s => s.type === 'Classic').length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold mb-4">Classic</h3>
                      
                      <div className="space-y-6">
                        {selectedSites.filter(s => s.type === 'Classic').map((site, siteIndex) => (
                          <div key={site.id} className="border rounded-lg">
                            {/* Site Header */}
                            <div className="p-4 border-b">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-16 h-12 bg-gray-200 rounded"></div>
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <Badge variant="secondary" className="bg-gray-100 text-gray-800">CLASSIC</Badge>
                                      <span className="font-medium">{site.name}</span>
                                    </div>
                                    <div className="text-sm text-gray-600">{site.location}</div>
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-8 text-center text-sm">
                                  <div>
                                    <div className="text-gray-500">Site Location</div>
                                    <div className="font-medium">{site.location.split(',')[0]}</div>
                                  </div>
                                  <div>
                                    <div className="text-gray-500">Total Price</div>
                                    <div className="font-medium">MYR {Math.round(site.price * 0.6).toLocaleString()}</div>
                                  </div>
                                  <div>
                                    <div className="text-gray-500">Duration</div>
                                    <div className="font-medium">30 days</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Site Performance */}
                            <div className="p-4 bg-gray-50">
                              <div className="text-sm font-medium mb-2">Site Performance</div>
                              <div className="grid grid-cols-4 gap-8 text-sm">
                                <div>
                                  <div className="text-gray-500">Impressions</div>
                                  <div className="font-medium">{Math.round(site.impressions * 0.7).toLocaleString()}</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Unique Reach</div>
                                  <div className="font-medium">{Math.round(site.uniqueReach * 0.8).toLocaleString()}</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">eCPM</div>
                                  <div className="font-medium">Not disclosed</div>
                                </div>
                                <div>
                                  <div className="text-gray-500">Avg Freq</div>
                                  <div className="font-medium">8.70</div>
                                </div>
                              </div>
                            </div>

                            {/* Schedules */}
                            <div className="p-4">
                              {site.schedules.length > 0 ? (
                                <div className="space-y-4">
                                  {site.schedules.map((schedule, scheduleIndex) => (
                                    <div key={schedule.id} className="bg-gray-50 p-4 rounded">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="font-medium">Schedule {scheduleIndex + 1}</div>
                                        <div className="flex items-center gap-2">
                                          <Button 
                                            variant="outline" 
                                            size="sm"
                                            onClick={() => handleScheduleEdit(site.id, schedule.id)}
                                          >
                                            Edit
                                          </Button>
                                          <Button 
                                            variant="outline" 
                                            size="sm" 
                                            className="text-red-600"
                                            onClick={() => handleScheduleRemove(site.id, schedule.id)}
                                          >
                                            Remove
                                          </Button>
                                        </div>
                                      </div>
                                      <div className="text-sm text-gray-600">
                                        <Calendar className="w-4 h-4 inline mr-1" />
                                        {formatDate(schedule.startDate)} to {formatDate(schedule.endDate)}
                                      </div>
                                      <div className="text-sm text-gray-600">
                                        Play days: {schedule.playDays.join(', ')}
                                      </div>
                                      {schedule.isRoadblock && (
                                        <div className="text-xs text-blue-600 font-medium mt-1">
                                          🚧 Roadblock - Group {schedule.roadblockGroupId}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center py-4">
                                  <div className="text-gray-500 mb-2">No schedules configured</div>
                                </div>
                              )}
                              
                              <div className="text-right mt-4">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => addScheduleToSite(site.id)}
                                  className="text-blue-600"
                                >
                                  Add Schedule
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Done Step */}
                  {scheduleStep === 3 && (
                    <div className="text-center py-12">
                      <div className="text-lg font-semibold text-green-600 mb-4">Campaign Scheduling Complete!</div>
                      <div className="text-gray-600 mb-6">
                        All selected sites have been scheduled. Ready to generate proposal.
                      </div>
                      <Button 
                        onClick={() => handleGenerateProposal()} 
                        disabled={createCampaignMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {createCampaignMutation.isPending ? "Generating..." : "Generate Final Proposal"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Schedule Dialog */}
        <ScheduleDialog
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          siteName={selectedSiteForSchedule?.name || ""}
          siteId={selectedSiteForSchedule?.id || 0}
          onSave={handleScheduleSave}
          campaignStartDate={campaignData.startDate}
          campaignEndDate={campaignData.endDate}
          roadblockModeEnabled={roadblockModeEnabled}
          roadblockDurationMinutes={campaignData.roadblockDurationMinutes}
          roadblockMaxDuration={campaignData.roadblockMaxDuration}
          existingRoadblockGroups={getRoadblockGroups()}
          onSOVConflictDetected={(conflictData) => {
            setSovConflictData(conflictData);
            setShowConflictDialog(true);
          }}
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

        {/* SOV Conflict Dialog */}
        {sovConflictData && (
          <SOVConflictDialog
            open={showConflictDialog}
            onOpenChange={setShowConflictDialog}
            conflictData={sovConflictData}
            siteName={selectedSiteForSchedule?.name || ""}
            onProceedWithRoadblock={() => {
              setRoadblockModeEnabled(true);
              setShowConflictDialog(false);
              setShowScheduleDialog(true);
              toast({
                title: "Roadblock Mode Enabled",
                description: "You can now override existing bookings with roadblock scheduling.",
              });
            }}
            onCancel={() => {
              setShowConflictDialog(false);
              setSovConflictData(null);
            }}
            onAdjustSchedule={() => {
              setShowConflictDialog(false);
              setShowScheduleDialog(true);
            }}
          />
        )}
      </div>
    </div>
  );
}