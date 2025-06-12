import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { 
  ArrowLeft,
  Search,
  RotateCcw,
  MapPin,
  DollarSign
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

export default function MapView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null);
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [filteredInventories, setFilteredInventories] = useState<Inventory[]>([]);
  const [showDrawTools, setShowDrawTools] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [radiusFilter, setRadiusFilter] = useState([5]);
  const [cpmRange, setCpmRange] = useState([0, 100]);

  // Initialize inventories
  useEffect(() => {
    // Parse URL parameters for inventory filtering
    const urlParams = new URLSearchParams(window.location.search);
    const inventoryIds = urlParams.get('inventories')?.split(',') || [];
    
    // Sample inventory data
    const sampleInventories: Inventory[] = [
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
      }
    ];

    setInventories(sampleInventories);
    setFilteredInventories(sampleInventories);
  }, []);

  const getMarkerColor = (type: string) => {
    const colors = {
      billboard: '#3b82f6',
      digital: '#ef4444',
      transit: '#10b981',
      'street-furniture': '#f59e0b'
    };
    return colors[type as keyof typeof colors] || '#6b7280';
  };

  const getBadgeVariant = (availability: number) => {
    if (availability >= 80) return 'default';
    if (availability >= 50) return 'secondary';
    return 'destructive';
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = inventories.filter(inv => 
      inv.name.toLowerCase().includes(query.toLowerCase()) ||
      inv.location.address.toLowerCase().includes(query.toLowerCase()) ||
      inv.mediaOwner.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredInventories(filtered);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setRadiusFilter([5]);
    setCpmRange([0, 100]);
    setFilteredInventories(inventories);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Map View</h1>
            <p className="text-sm text-muted-foreground">
              Interactive inventory map with geofencing tools
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="draw-tools" className="text-sm">Drawing Tools</Label>
            <Switch
              id="draw-tools"
              checked={showDrawTools}
              onCheckedChange={setShowDrawTools}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Label htmlFor="heatmap" className="text-sm">Heatmap</Label>
            <Switch
              id="heatmap"
              checked={showHeatmap}
              onCheckedChange={setShowHeatmap}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left Panel - Inventory List */}
        <div className="w-80 border-r bg-white">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search inventories..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="p-4 border-b space-y-4">
            <div>
              <Label className="text-sm font-medium">Radius Filter (km)</Label>
              <Slider
                value={radiusFilter}
                onValueChange={setRadiusFilter}
                max={50}
                min={1}
                step={1}
                className="mt-2"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {radiusFilter[0]} km radius
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">CPM Range (USD)</Label>
              <Slider
                value={cpmRange}
                onValueChange={setCpmRange}
                max={100}
                min={0}
                step={5}
                className="mt-2"
              />
              <div className="text-xs text-muted-foreground mt-1">
                USD {cpmRange[0]} - USD {cpmRange[1]}
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={clearFilters}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-3">
              {filteredInventories.map(inventory => (
                <Card 
                  key={inventory.id}
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedInventory?.id === inventory.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedInventory(inventory)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm leading-tight">{inventory.name}</h4>
                      <Badge variant={getBadgeVariant(inventory.availability)} className="text-xs">
                        {inventory.availability}%
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{inventory.location.address}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{inventory.mediaOwner}</span>
                      <span className="font-medium">USD {inventory.cpm}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel - Map Placeholder */}
        <div className="flex-1 relative bg-gray-100">
          {/* Map Placeholder */}
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                <MapPin className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Interactive Map</h3>
              <p className="text-sm text-gray-600 mb-4">
                Map functionality requires Mapbox integration
              </p>
              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                {filteredInventories.map((inventory) => (
                  <div
                    key={inventory.id}
                    className="p-3 bg-white rounded-lg shadow-sm border cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setSelectedInventory(inventory)}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getMarkerColor(inventory.type) }}
                      />
                      <span className="text-xs font-medium">{inventory.name.split(' ')[0]}</span>
                    </div>
                    <div className="text-xs text-gray-500">{inventory.location.address.split(' ')[0]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Map Info Overlay */}
          <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 text-xs space-y-1">
            <div>Coordinates: 40.7589, -73.9876</div>
            <div>Zoom: 12</div>
            <div>Inventories: {filteredInventories.length}</div>
          </div>

          {/* Legend */}
          <Card className="absolute bottom-4 left-4 p-3">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs">Billboard</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-xs">Digital</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-xs">Transit</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-xs">Street Furniture</span>
              </div>
            </CardContent>
          </Card>

          {/* Selected Inventory Details */}
          {selectedInventory && (
            <Card className="absolute top-4 right-4 w-80">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base leading-tight">{selectedInventory.name}</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setSelectedInventory(null)}
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">
                  {selectedInventory.location.address}
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <div className="font-medium capitalize">{selectedInventory.type}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Format:</span>
                    <div className="font-medium">{selectedInventory.format}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">CPM:</span>
                    <div className="font-medium">USD {selectedInventory.cpm}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Availability:</span>
                    <div className="font-medium">{selectedInventory.availability}%</div>
                  </div>
                </div>

                <div className="text-sm">
                  <span className="text-muted-foreground">Media Owner:</span>
                  <div className="font-medium">{selectedInventory.mediaOwner}</div>
                </div>

                <div className="text-sm">
                  <span className="text-muted-foreground">Est. Impressions:</span>
                  <div className="font-medium">{selectedInventory.impressions.toLocaleString()}</div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button size="sm" className="flex-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    Select
                  </Button>
                  <Button variant="outline" size="sm">
                    <DollarSign className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}