import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import mapboxgl from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { 
  Map, 
  Search, 
  Navigation, 
  Circle, 
  Square, 
  Minus, 
  RotateCcw,
  Layers,
  MapPin,
  DollarSign,
  Edit3,
  Trash2,
  ArrowLeft
} from 'lucide-react';

interface Inventory {
  id: string;
  name: string;
  type: string;
  format: string;
  mediaOwner: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  cpm: number;
  impressions: number;
  availability: number;
}

// Mock inventory data that matches the actual campaign inventories
const MOCK_INVENTORIES: Inventory[] = [
  {
    id: "inv1",
    name: "Billboard - 5th Avenue Premium",
    type: "billboard",
    format: "traditional",
    mediaOwner: "ClearChannel Outdoor",
    location: { lat: 40.7614, lng: -73.9776, address: "5th Avenue & 42nd Street" },
    cpm: 42.50,
    impressions: 400000,
    availability: 85
  },
  {
    id: "inv2", 
    name: "Transit Bus #421 - Routes 5-9",
    type: "transit",
    format: "bus-side",
    mediaOwner: "Transit Media Inc",
    location: { lat: 40.7309, lng: -73.9872, address: "Metro Transit Center" },
    cpm: 18.75,
    impressions: 120000,
    availability: 100
  },
  {
    id: "inv3",
    name: "Digital Display - Times Square",
    type: "digital",
    format: "video",
    mediaOwner: "JCDecaux",
    location: { lat: 40.7589, lng: -73.9851, address: "1 Times Square" },
    cpm: 65.0,
    impressions: 200000,
    availability: 50
  },
  {
    id: "inv4",
    name: "Mall Kiosk - Midtown Shopping Center",
    type: "street-furniture",
    format: "kiosk",
    mediaOwner: "Mall Media Network",
    location: { lat: 40.7482, lng: -73.9942, address: "500 Shopping Center Blvd" },
    cpm: 24.5,
    impressions: 150000,
    availability: 100
  },
  {
    id: "inv5",
    name: "Highway Billboard - I-95 North",
    type: "billboard",
    format: "large",
    mediaOwner: "Outfront Media",
    location: { lat: 40.8224, lng: -73.8572, address: "I-95 Mile Marker 23" },
    cpm: 28.3,
    impressions: 250000,
    availability: 75
  }
];

export default function MapView() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTool, setSelectedTool] = useState<'pan' | 'circle' | 'polygon' | 'line'>('pan');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [heatmapHour, setHeatmapHour] = useState(12);
  const [show3D, setShow3D] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null);
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const draw = useRef<MapboxDraw | null>(null);

  // Initialize inventory data
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inventoryIds = urlParams.get('inventories')?.split(',') || [];
    
    let selectedInventories = MOCK_INVENTORIES;
    
    if (inventoryIds.length > 0 && inventoryIds[0] !== '') {
      const filtered = MOCK_INVENTORIES.filter(inv => 
        inventoryIds.includes(inv.id)
      );
      if (filtered.length > 0) {
        selectedInventories = filtered;
      }
    }
    
    setInventories(selectedInventories);
    if (selectedInventories.length > 0) {
      setSelectedInventory(selectedInventories[0]);
    }
  }, []);

  // Initialize Mapbox
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-73.9857, 40.7484], // NYC center
      zoom: 11,
      pitch: show3D ? 45 : 0,
      bearing: 0
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right');

    // Initialize drawing tools
    draw.current = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true
      },
      defaultMode: 'draw_polygon'
    });

    map.current.addControl(draw.current);

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Add inventory markers
  useEffect(() => {
    if (!map.current || inventories.length === 0) return;

    // Clear existing markers
    const existingMarkers = document.querySelectorAll('.mapboxgl-marker');
    existingMarkers.forEach(marker => marker.remove());

    // Add markers for each inventory
    inventories.forEach((inventory) => {
      const el = document.createElement('div');
      el.className = 'inventory-marker';
      el.style.cssText = `
        background-color: ${inventory.type === 'digital' ? '#3b82f6' : inventory.type === 'billboard' ? '#ef4444' : inventory.type === 'transit' ? '#10b981' : '#f59e0b'};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        cursor: pointer;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      `;

      const marker = new mapboxgl.Marker(el)
        .setLngLat([inventory.location.lng, inventory.location.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="padding: 8px;">
                <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${inventory.name}</h3>
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">Type: ${inventory.type}</p>
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">CPM: $${inventory.cpm}</p>
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">Impressions: ${inventory.impressions.toLocaleString()}</p>
                <p style="margin: 0; font-size: 12px; color: #666;">Availability: ${inventory.availability}%</p>
              </div>
            `)
        )
        .addTo(map.current!);

      el.addEventListener('click', () => {
        setSelectedInventory(inventory);
      });
    });

    // Fit map to show all markers
    if (inventories.length > 1) {
      const bounds = new mapboxgl.LngLatBounds();
      inventories.forEach(inv => {
        bounds.extend([inv.location.lng, inv.location.lat]);
      });
      map.current.fitBounds(bounds, { padding: 50 });
    }
  }, [inventories]);

  // Handle 3D view toggle
  useEffect(() => {
    if (!map.current) return;
    
    map.current.easeTo({
      pitch: show3D ? 45 : 0,
      duration: 1000
    });
  }, [show3D]);

  // Handle drawing tool changes
  useEffect(() => {
    if (!draw.current) return;

    switch (selectedTool) {
      case 'circle':
        draw.current.changeMode('draw_circle');
        break;
      case 'polygon':
        draw.current.changeMode('draw_polygon');
        break;
      case 'line':
        draw.current.changeMode('draw_line_string');
        break;
      default:
        draw.current.changeMode('simple_select');
    }
  }, [selectedTool]);

  // Handle heatmap layer
  useEffect(() => {
    if (!map.current) return;

    if (showHeatmap) {
      // Add heatmap layer based on time of day
      if (!map.current.getSource('heatmap-data')) {
        // Generate mock audience data points around inventories
        const heatmapData = inventories.flatMap(inv => {
          const points = [];
          const baseIntensity = Math.random() * 0.8 + 0.2; // 0.2 to 1.0
          const timeMultiplier = heatmapHour >= 8 && heatmapHour <= 18 ? 1.2 : 0.6; // Higher during business hours
          
          // Create multiple points around each inventory location
          for (let i = 0; i < 10; i++) {
            const offsetLat = (Math.random() - 0.5) * 0.01;
            const offsetLng = (Math.random() - 0.5) * 0.01;
            points.push({
              type: 'Feature' as const,
              properties: {
                intensity: baseIntensity * timeMultiplier
              },
              geometry: {
                type: 'Point' as const,
                coordinates: [inv.location.lng + offsetLng, inv.location.lat + offsetLat]
              }
            });
          }
          return points;
        });

        map.current.addSource('heatmap-data', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: heatmapData
          }
        });

        map.current.addLayer({
          id: 'heatmap-layer',
          type: 'heatmap',
          source: 'heatmap-data',
          maxzoom: 15,
          paint: {
            'heatmap-weight': [
              'interpolate',
              ['linear'],
              ['get', 'intensity'],
              0, 0,
              1, 1
            ],
            'heatmap-intensity': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0, 1,
              15, 3
            ],
            'heatmap-color': [
              'interpolate',
              ['linear'],
              ['heatmap-density'],
              0, 'rgba(33,102,172,0)',
              0.2, 'rgb(103,169,207)',
              0.4, 'rgb(209,229,240)',
              0.6, 'rgb(253,219,199)',
              0.8, 'rgb(239,138,98)',
              1, 'rgb(178,24,43)'
            ],
            'heatmap-radius': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0, 2,
              15, 20
            ]
          }
        }, 'waterway-label');
      }
    } else {
      // Remove heatmap layer
      if (map.current.getLayer('heatmap-layer')) {
        map.current.removeLayer('heatmap-layer');
      }
      if (map.current.getSource('heatmap-data')) {
        map.current.removeSource('heatmap-data');
      }
    }
  }, [showHeatmap, heatmapHour, inventories]);

  const handleInventoryClick = (inventory: Inventory) => {
    setSelectedInventory(inventory);
  };

  const handleRemoveInventory = (inventoryId: string) => {
    const updatedInventories = inventories.filter(inv => inv.id !== inventoryId);
    setInventories(updatedInventories);
    
    // Update URL to reflect changes
    const newIds = updatedInventories.map(inv => inv.id).join(',');
    const newUrl = `${window.location.pathname}?inventories=${newIds}`;
    window.history.replaceState({}, '', newUrl);
  };

  const getInventoryIcon = (type: string) => {
    switch (type) {
      case 'billboard': return '🏙️';
      case 'digital': return '📺';
      case 'transit': return '🚌';
      case 'street-furniture': return '🪑';
      default: return '📍';
    }
  };

  const formatCurrency = (amount: number, currency = 'USD') => {
    return `${currency} ${new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
    }).format(amount)}`;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className="h-screen flex bg-background overflow-hidden">
      {/* Left Panel - 25% */}
      <div className="w-1/4 border-r bg-muted/30 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-2 mb-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => window.close()}
              className="p-1"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold">Selected Inventories</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {inventories.length} {inventories.length === 1 ? 'inventory' : 'inventories'} selected
          </p>
        </div>

        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search POIs, addresses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Inventory List */}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {inventories.map((inventory) => (
              <Card 
                key={inventory.id} 
                className={`cursor-pointer transition-all ${
                  selectedInventory?.id === inventory.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => handleInventoryClick(inventory)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getInventoryIcon(inventory.type)}</span>
                      <div>
                        <CardTitle className="text-sm">{inventory.name}</CardTitle>
                        <p className="text-xs text-muted-foreground">{inventory.location.address}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveInventory(inventory.id);
                      }}
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Type:</span>
                      <Badge variant="outline" className="text-xs">{inventory.type}</Badge>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Media Owner:</span>
                      <span className="font-medium">{inventory.mediaOwner}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">CPM:</span>
                      <span className="font-medium">{formatCurrency(inventory.cpm)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Impressions:</span>
                      <span className="font-medium">{formatNumber(inventory.impressions)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Availability:</span>
                      <span className={`font-medium ${inventory.availability > 70 ? 'text-green-600' : inventory.availability > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {inventory.availability}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {inventories.length === 0 && (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                <p className="mt-4 text-sm text-muted-foreground">No inventories selected</p>
                <p className="text-xs text-muted-foreground">Close and select inventories from main view</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Right Panel - 75% */}
      <div className="flex-1 flex flex-col">
        {/* Map Controls */}
        <div className="p-4 border-b bg-background">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium">Map Controls</h3>
              
              {/* Drawing Tools */}
              <div className="flex items-center gap-1 ml-4">
                <Button
                  variant={selectedTool === 'pan' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('pan')}
                  className="h-8 w-8 p-0"
                >
                  <Navigation className="h-4 w-4" />
                </Button>
                <Button
                  variant={selectedTool === 'circle' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('circle')}
                  className="h-8 w-8 p-0"
                >
                  <Circle className="h-4 w-4" />
                </Button>
                <Button
                  variant={selectedTool === 'polygon' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('polygon')}
                  className="h-8 w-8 p-0"
                >
                  <Square className="h-4 w-4" />
                </Button>
                <Button
                  variant={selectedTool === 'line' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('line')}
                  className="h-8 w-8 p-0"
                >
                  <Minus className="h-4 w-4" />
                </Button>
              </div>

              {/* View Controls */}
              <div className="flex items-center gap-4 ml-4">
                <div className="flex items-center gap-1">
                  <Switch
                    id="3d-view"
                    checked={show3D}
                    onCheckedChange={setShow3D}
                  />
                  <Label htmlFor="3d-view" className="text-xs">3D</Label>
                </div>
                
                <div className="flex items-center gap-1">
                  <Switch
                    id="heatmap"
                    checked={showHeatmap}
                    onCheckedChange={setShowHeatmap}
                  />
                  <Label htmlFor="heatmap" className="text-xs">Heatmap</Label>
                </div>
              </div>
            </div>

            <Button variant="outline" size="sm">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset View
            </Button>
          </div>

          {/* Heatmap Time Control */}
          {showHeatmap && (
            <div className="mt-3 p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-4">
                <Label className="text-xs">Audience Activity Hour:</Label>
                <div className="flex-1 max-w-xs">
                  <Slider
                    value={[heatmapHour]}
                    onValueChange={(value) => setHeatmapHour(value[0])}
                    max={23}
                    min={0}
                    step={1}
                  />
                </div>
                <span className="text-xs font-medium w-12">
                  {heatmapHour.toString().padStart(2, '0')}:00
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          <div ref={mapContainer} className="w-full h-full" />

          {/* Map Layer Controls */}
          <div className="absolute top-4 right-4">
            <Card className="w-48">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  Map Layers
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Satellite</Label>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Traffic</Label>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">POIs</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Demographics</Label>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Info Panel */}
        {selectedInventory && (
          <div className="border-t bg-background p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <h4 className="font-medium">{selectedInventory.name}</h4>
                  <p className="text-sm text-muted-foreground">{selectedInventory.location.address}</p>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span>{formatCurrency(selectedInventory.cpm)} CPM</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>{formatNumber(selectedInventory.impressions)} impressions</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>{selectedInventory.availability}% available</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Edit3 className="h-4 w-4 mr-2" />
                Edit Details
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}