import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight as ChevronRightIcon
} from 'lucide-react';

interface CampaignBlock {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  color: string;
  status: 'confirmed' | 'pending';
  details: {
    dates: string;
    duration: string;
    advertiser: string;
    contractNumber: string;
    campaignStatus: string;
    purchaseType: string;
    accountExecutive: string;
    spotLength: string;
    holdUntil?: string;
    saturation: string;
    dayPart: string;
  };
}

interface Spot {
  id: string;
  name: string;
  campaigns: CampaignBlock[];
}

interface InventoryItem {
  id: string;
  name: string;
  description: string;
  expanded: boolean;
  spots: Spot[];
}

type ZoomLevel = 'minute' | 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';

export default function AvailabilityView() {
  const [inventories, setInventories] = useState<InventoryItem[]>([]);
  const [hoveredCampaign, setHoveredCampaign] = useState<CampaignBlock | null>(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>('month');
  const [selectedCount, setSelectedCount] = useState(0);

  // Initialize with sample data
  useEffect(() => {
    // Parse URL parameters for inventory filtering
    const urlParams = new URLSearchParams(window.location.search);
    const inventoryIds = urlParams.get('inventories')?.split(',') || [];
    
    // Generate sample data for demonstration
    const sampleInventories = createSampleInventories();
    setInventories(sampleInventories);
  }, []);

  const createSampleInventories = (): InventoryItem[] => {
    const campaigns = [
      { name: "Americana", color: "#dc2626" },
      { name: "BMW", color: "#2563eb" },
      { name: "Coca-Cola", color: "#dc2626" },
      { name: "Apple", color: "#6b7280" },
      { name: "Nike", color: "#16a34a" },
      { name: "Ray-Ban", color: "#ea580c" },
      { name: "Tudor", color: "#991b1b" },
      { name: "Netflix", color: "#ef4444" },
      { name: "Samsung", color: "#3b82f6" },
      { name: "Microsoft", color: "#059669" }
    ];

    const locations = [
      "Midtown/Theater District - 54th & Broadway",
      "Times Square - 42nd & 7th Ave", 
      "Union Square - 14th & Broadway",
      "SoHo - Spring & Broadway",
      "Financial District - Wall & Water"
    ];

    return locations.map((location, i) => {
      const spotCount = Math.floor(Math.random() * 5) + 3;
      const spots: Spot[] = [];
      
      for (let j = 1; j <= spotCount; j++) {
        const spotCampaigns = campaigns
          .filter(() => Math.random() > 0.7)
          .slice(0, Math.floor(Math.random() * 2) + 1)
          .map((campaign, index) => {
            const startOffset = Math.floor(Math.random() * 60) - 30;
            const duration = Math.floor(Math.random() * 21) + 7;
            
            const startDate = new Date();
            startDate.setDate(startDate.getDate() + startOffset);
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + duration);

            const status: 'pending' | 'confirmed' = Math.random() > 0.7 ? 'pending' : 'confirmed';
            
            return {
              id: `camp-${i}-${j}-${index}`,
              name: campaign.name,
              startDate,
              endDate,
              color: campaign.color,
              status,
              details: {
                dates: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
                duration: `${duration} days`,
                advertiser: campaign.name,
                contractNumber: `CNT${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
                campaignStatus: Math.random() > 0.7 ? 'Pending Approval' : 'Live Campaign',
                purchaseType: 'GRP',
                accountExecutive: 'John Smith',
                spotLength: '30s',
                holdUntil: Math.random() > 0.7 ? '12/15/2024' : undefined,
                saturation: 'Standard',
                dayPart: 'Prime Time'
              }
            };
          });
        
        spots.push({
          id: `spot-${i}-${j}`,
          name: `Spot ${j}`,
          campaigns: spotCampaigns
        });
      }

      return {
        id: `inv-${i + 1000}`,
        name: `${i + 1000}`,
        description: location,
        expanded: false,
        spots
      };
    });
  };

  const toggleInventoryExpansion = (inventoryId: string) => {
    setInventories(prev => prev.map(inv => 
      inv.id === inventoryId ? { ...inv, expanded: !inv.expanded } : inv
    ));
  };

  const getTimelineWidth = () => {
    const levels = {
      minute: 2000,
      hour: 1500,
      day: 1200,
      week: 800,
      month: 600,
      quarter: 400,
      year: 300
    };
    return levels[zoomLevel];
  };

  const getColumnWidth = () => {
    const levels = {
      minute: 20,
      hour: 15,
      day: 12,
      week: 8,
      month: 6,
      quarter: 4,
      year: 3
    };
    return levels[zoomLevel];
  };

  const generateTimeColumns = () => {
    const columnWidth = getColumnWidth();
    const totalColumns = Math.floor(getTimelineWidth() / columnWidth);
    const columns = [];
    
    for (let i = 0; i < totalColumns; i++) {
      const date = new Date(currentDate);
      
      switch (zoomLevel) {
        case 'day':
          date.setDate(currentDate.getDate() + i);
          columns.push({
            date: new Date(date),
            label: date.getDate().toString(),
            isWeekend: date.getDay() === 0 || date.getDay() === 6
          });
          break;
        case 'week':
          date.setDate(currentDate.getDate() + (i * 7));
          columns.push({
            date: new Date(date),
            label: `W${Math.ceil(date.getDate() / 7)}`,
            isWeekend: false
          });
          break;
        case 'month':
          date.setMonth(currentDate.getMonth() + i);
          columns.push({
            date: new Date(date),
            label: date.toLocaleDateString('en', { month: 'short' }),
            isWeekend: false
          });
          break;
        default:
          date.setDate(currentDate.getDate() + i);
          columns.push({
            date: new Date(date),
            label: date.getDate().toString(),
            isWeekend: date.getDay() === 0 || date.getDay() === 6
          });
      }
    }
    
    return columns;
  };

  const getCampaignPosition = (campaign: CampaignBlock) => {
    const columnWidth = getColumnWidth();
    const startDiff = Math.floor((campaign.startDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    const endDiff = Math.floor((campaign.endDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      left: Math.max(0, startDiff * columnWidth),
      width: Math.max(columnWidth, (endDiff - startDiff) * columnWidth)
    };
  };

  const handleMouseEnter = (campaign: CampaignBlock, event: React.MouseEvent) => {
    setHoveredCampaign(campaign);
    setHoverPosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (hoveredCampaign) {
      setHoverPosition({ x: event.clientX, y: event.clientY });
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    const increment = zoomLevel === 'day' ? 7 : zoomLevel === 'week' ? 30 : 90;
    
    if (direction === 'prev') {
      newDate.setDate(currentDate.getDate() - increment);
    } else {
      newDate.setDate(currentDate.getDate() + increment);
    }
    
    setCurrentDate(newDate);
  };

  const zoomIn = () => {
    const levels: ZoomLevel[] = ['year', 'quarter', 'month', 'week', 'day', 'hour', 'minute'];
    const currentIndex = levels.indexOf(zoomLevel);
    if (currentIndex < levels.length - 1) {
      setZoomLevel(levels[currentIndex + 1]);
    }
  };

  const zoomOut = () => {
    const levels: ZoomLevel[] = ['year', 'quarter', 'month', 'week', 'day', 'hour', 'minute'];
    const currentIndex = levels.indexOf(zoomLevel);
    if (currentIndex > 0) {
      setZoomLevel(levels[currentIndex - 1]);
    }
  };

  const resetView = () => {
    setCurrentDate(new Date());
    setZoomLevel('month');
  };

  const timeColumns = generateTimeColumns();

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
            <h1 className="text-xl font-semibold">Availability Timeline</h1>
            <p className="text-sm text-muted-foreground">
              Interactive scheduling view with campaign blocks
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <span>Selected: {selectedCount}</span>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="flex-1 flex flex-col">
        {/* Timeline Header */}
        <div className="flex border-b bg-white">
          {/* Left Panel Header */}
          <div className="w-80 border-r p-4 bg-muted/30">
            <h3 className="font-medium">Inventory Assets</h3>
          </div>
          
          {/* Timeline Header */}
          <div className="flex-1 overflow-x-auto">
            <div style={{ width: getTimelineWidth() }}>
              <div className="flex border-b bg-muted/50 p-2">
                <div className="text-center font-medium">
                  {currentDate.toLocaleDateString('en', { 
                    month: 'long', 
                    year: 'numeric' 
                  })} - {zoomLevel} view
                </div>
              </div>
              <div className="flex">
                {timeColumns.map((column, index) => (
                  <div
                    key={index}
                    className={`border-r text-center py-2 text-xs ${
                      column.isWeekend ? 'bg-muted/30' : 'bg-white'
                    }`}
                    style={{ width: getColumnWidth() }}
                  >
                    {column.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Body */}
        <div className="flex-1 flex">
          {/* Left Panel - Inventory List */}
          <div className="w-80 border-r bg-white">
            <ScrollArea className="h-full">
              <div className="p-4 space-y-1">
                {inventories.map((inventory) => (
                  <div key={inventory.id}>
                    {/* Inventory Row */}
                    <div 
                      className="flex items-center justify-between h-8 px-2 hover:bg-muted/50 cursor-pointer rounded"
                      onClick={() => toggleInventoryExpansion(inventory.id)}
                    >
                      <div className="flex items-center gap-2">
                        {inventory.expanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <span className="font-medium text-sm">{inventory.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {inventory.spots.length} spots
                      </span>
                    </div>

                    {/* Spots (when expanded) */}
                    {inventory.expanded && (
                      <div className="ml-6 space-y-1">
                        {inventory.spots.map((spot) => (
                          <div 
                            key={spot.id}
                            className="flex items-center h-8 px-2 hover:bg-muted/30 cursor-pointer rounded text-sm text-muted-foreground"
                          >
                            {spot.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Right Panel - Timeline Grid */}
          <div className="flex-1 overflow-auto" onMouseMove={handleMouseMove}>
            <div style={{ width: getTimelineWidth() }}>
              {inventories.map((inventory) => (
                <div key={inventory.id}>
                  {/* Inventory Timeline Row */}
                  <div className="flex border-b relative h-8 bg-white hover:bg-muted/20">
                    {timeColumns.map((_, index) => (
                      <div
                        key={index}
                        className="border-r h-full"
                        style={{ width: getColumnWidth() }}
                      />
                    ))}
                    
                    {/* Campaign blocks for consolidated view */}
                    {!inventory.expanded && inventory.spots.flatMap(spot => spot.campaigns).map((campaign) => {
                      const position = getCampaignPosition(campaign);
                      return (
                        <div
                          key={campaign.id}
                          className="absolute top-1 h-6 rounded text-white text-xs flex items-center px-1 cursor-pointer opacity-90 hover:opacity-100"
                          style={{
                            left: position.left,
                            width: position.width,
                            backgroundColor: campaign.color,
                            border: campaign.status === 'pending' ? '2px dashed white' : 'none'
                          }}
                          onMouseEnter={(e) => handleMouseEnter(campaign, e)}
                          onMouseLeave={() => setHoveredCampaign(null)}
                        >
                          <span className="truncate">{campaign.name}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Spot Timeline Rows (when expanded) */}
                  {inventory.expanded && inventory.spots.map((spot) => (
                    <div key={spot.id} className="flex border-b relative h-8 bg-white hover:bg-muted/20">
                      {timeColumns.map((_, index) => (
                        <div
                          key={index}
                          className="border-r h-full"
                          style={{ width: getColumnWidth() }}
                        />
                      ))}
                      
                      {/* Campaign blocks for each spot */}
                      {spot.campaigns.map((campaign) => {
                        const position = getCampaignPosition(campaign);
                        return (
                          <div
                            key={campaign.id}
                            className="absolute top-1 h-6 rounded text-white text-xs flex items-center px-1 cursor-pointer opacity-90 hover:opacity-100"
                            style={{
                              left: position.left,
                              width: position.width,
                              backgroundColor: campaign.color,
                              border: campaign.status === 'pending' ? '2px dashed white' : 'none'
                            }}
                            onMouseEnter={(e) => handleMouseEnter(campaign, e)}
                            onMouseLeave={() => setHoveredCampaign(null)}
                          >
                            <span className="truncate">{campaign.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="border-t bg-white p-4">
        <div className="flex items-center justify-between">
          {/* Left: Date Navigation */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateDate('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateDate('next')}>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={resetView}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Today
            </Button>
          </div>

          {/* Center: Availability Status Legends */}
          <div className="flex items-center gap-6">
            <div className="text-sm font-medium text-muted-foreground">Availability Status:</div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-sm">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded"></div>
                <span className="text-sm">Booked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span className="text-sm">Hold</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-sm">Maintenance</span>
              </div>
            </div>
          </div>

          {/* Right: Zoom Controls */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={zoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground min-w-[60px] text-center">
              {zoomLevel}
            </span>
            <Button variant="outline" size="sm" onClick={zoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Campaign Details Tooltip */}
      {hoveredCampaign && (
        <div
          className="fixed z-50 bg-popover border rounded-lg shadow-lg p-4 max-w-sm"
          style={{
            left: hoverPosition.x + 10,
            top: hoverPosition.y - 100
          }}
        >
          <div className="space-y-2">
            <div className="font-semibold text-sm">{hoveredCampaign.name}</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Dates:</span>
                <div>{hoveredCampaign.details.dates}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Duration:</span>
                <div>{hoveredCampaign.details.duration}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>
                <div>{hoveredCampaign.details.campaignStatus}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Contract:</span>
                <div>{hoveredCampaign.details.contractNumber}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}