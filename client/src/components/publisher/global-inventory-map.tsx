import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Search, Filter, Monitor, Activity, AlertTriangle, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import mapboxgl from "mapbox-gl";

interface InventoryLocation {
  id: string;
  name: string;
  city: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  screenType: "Digital" | "Static" | "Transit" | "Retail";
  status: "Active" | "Maintenance" | "Offline" | "Available";
  fillRate: number;
  revenue24h: number;
  campaignsActive: number;
  lastUpdated: string;
}

interface MarketSummary {
  region: string;
  totalScreens: number;
  activeScreens: number;
  fillRate: number;
  revenue: number;
  alerts: number;
}

export default function GlobalInventoryMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState<InventoryLocation | null>(null);

  // Fetch inventory locations
  const { data: locations } = useQuery<InventoryLocation[]>({
    queryKey: ['/api/publisher/inventory/locations'],
    queryFn: () => fetch('/api/publisher/inventory/locations').then(res => res.json()),
  });

  // Fetch market summaries
  const { data: marketSummaries } = useQuery<MarketSummary[]>({
    queryKey: ['/api/publisher/inventory/markets'],
    queryFn: () => fetch('/api/publisher/inventory/markets').then(res => res.json()),
  });

  // Initialize Mapbox
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [0, 20], // Center on world view
      zoom: 2,
      projection: { name: 'mercator' }
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Add markers when locations data is available
  useEffect(() => {
    if (!map.current || !locations) return;

    // Clear existing markers
    const existingMarkers = document.querySelectorAll('.mapboxgl-marker');
    existingMarkers.forEach(marker => marker.remove());

    // Filter locations based on search and filters
    const filteredLocations = locations.filter(location => {
      const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           location.city.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRegion = selectedRegion === "all" || location.region === selectedRegion;
      const matchesStatus = selectedStatus === "all" || location.status === selectedStatus;
      
      return matchesSearch && matchesRegion && matchesStatus;
    });

    // Add markers for filtered locations
    filteredLocations.forEach(location => {
      const statusColor = {
        'Active': '#10b981', // green
        'Available': '#3b82f6', // blue
        'Maintenance': '#f59e0b', // amber
        'Offline': '#ef4444' // red
      }[location.status];

      // Create marker element
      const markerEl = document.createElement('div');
      markerEl.className = 'cursor-pointer';
      markerEl.innerHTML = `
        <div class="w-4 h-4 rounded-full border-2 border-white shadow-lg" 
             style="background-color: ${statusColor}"></div>
      `;

      // Add click handler
      markerEl.addEventListener('click', () => {
        setSelectedLocation(location);
      });

      // Create marker
      new mapboxgl.Marker(markerEl)
        .setLngLat([location.longitude, location.latitude])
        .addTo(map.current!);
    });
  }, [locations, searchTerm, selectedRegion, selectedStatus]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Available': return 'bg-blue-100 text-blue-800';
      case 'Maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'Offline': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const regions = Array.from(new Set(locations?.map(l => l.region) || []));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Map and Controls */}
      <div className="lg:col-span-3 space-y-4">
        {/* Controls */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search locations or cities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Regions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  {regions.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Offline">Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Map */}
        <Card>
          <CardContent className="p-0">
            <div ref={mapContainer} className="h-96 w-full rounded-lg" />
          </CardContent>
        </Card>

        {/* Market Summaries */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {marketSummaries?.map((market) => (
            <Card key={market.region}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  {market.region}
                  {market.alerts > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {market.alerts} alerts
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Screens</span>
                  <span className="font-medium">{market.activeScreens}/{market.totalScreens}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Fill Rate</span>
                  <span className="font-medium">{market.fillRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Revenue (24h)</span>
                  <span className="font-medium">{formatCurrency(market.revenue)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${market.fillRate}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Location Details Panel */}
      <div className="lg:col-span-1">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Location Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedLocation ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{selectedLocation.name}</h3>
                  <p className="text-sm text-gray-600">{selectedLocation.city}, {selectedLocation.country}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <Badge className={getStatusBadgeVariant(selectedLocation.status)}>
                    {selectedLocation.status}
                  </Badge>
                  <Badge variant="outline">{selectedLocation.screenType}</Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Fill Rate</span>
                    <span className="font-medium">{selectedLocation.fillRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Revenue (24h)</span>
                    <span className="font-medium">{formatCurrency(selectedLocation.revenue24h)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Active Campaigns</span>
                    <span className="font-medium">{selectedLocation.campaignsActive}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Last Updated</span>
                    <span className="text-sm">{new Date(selectedLocation.lastUpdated).toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="pt-4 space-y-2">
                  <Button className="w-full" size="sm">
                    <Monitor className="h-4 w-4 mr-2" />
                    View Screen Details
                  </Button>
                  <Button variant="outline" className="w-full" size="sm">
                    <Activity className="h-4 w-4 mr-2" />
                    Performance Analytics
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Click on a location marker to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}