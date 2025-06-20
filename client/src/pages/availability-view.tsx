import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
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
  bonusType?: 'SAB' | 'GB' | null;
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

// Generate realistic campaign data
const generateCampaignBlocks = (): CampaignBlock[] => {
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

  const blocks: CampaignBlock[] = [];
  const today = new Date();

  campaigns.forEach((campaign, index) => {
    const startOffset = Math.floor(Math.random() * 60) - 30; // -30 to +30 days from today
    const duration = Math.floor(Math.random() * 21) + 7; // 7-28 days
    
    const startDate = new Date(today);
    startDate.setDate(today.getDate() + startOffset);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + duration);

    blocks.push({
      id: `camp-${index}`,
      name: campaign.name,
      startDate,
      endDate,
      color: campaign.color,
      status: Math.random() > 0.7 ? 'pending' : 'confirmed',
      bonusType: Math.random() > 0.8 ? 'SAB' : Math.random() > 0.9 ? 'GB' : null,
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
    });
  });

  return blocks;
};

// Create mock inventory data
const createMockInventories = (): InventoryItem[] => {
  const inventories: InventoryItem[] = [];
  const allCampaigns = generateCampaignBlocks();
  
  const locations = [
    "Midtown/Theater District - 54th & Broadway",
    "Times Square - 42nd & 7th Ave", 
    "Union Square - 14th & Broadway",
    "SoHo - Spring & Broadway",
    "Financial District - Wall & Water",
    "Central Park South - 59th & 6th Ave",
    "Brooklyn Bridge - Cadman Plaza",
    "Queens - Long Island City",
    "Bronx - Yankee Stadium",
    "Staten Island - Ferry Terminal"
  ];

  locations.forEach((location, i) => {
    const spotCount = Math.floor(Math.random() * 8) + 3; // 3-10 spots
    const spots: Spot[] = [];
    
    for (let j = 1; j <= spotCount; j++) {
      // Assign random campaigns to each spot
      const spotCampaigns = allCampaigns
        .filter(() => Math.random() > 0.6) // Random selection
        .slice(0, Math.floor(Math.random() * 3) + 1); // 1-3 campaigns per spot
      
      spots.push({
        id: `spot-${i}-${j}`,
        name: `Spot ${j}`,
        campaigns: spotCampaigns
      });
    }

    inventories.push({
      id: `inv-${i + 1000}`,
      name: `${i + 1000}`,
      description: location,
      expanded: false,
      spots
    });
  });

  return inventories;
};

type ZoomLevel = 'minute' | 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';

export default function AvailabilityView() {
  const [, setLocation] = useLocation();
  const [inventories, setInventories] = useState<InventoryItem[]>([]);
  const [hoveredCampaign, setHoveredCampaign] = useState<CampaignBlock | null>(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>('month');
  const [selectedCount, setSelectedCount] = useState(0);

  // Handle mouse wheel zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const levels: ZoomLevel[] = ['minute', 'hour', 'day', 'week', 'month', 'quarter', 'year'];
        const currentIndex = levels.indexOf(zoomLevel);
        
        if (e.deltaY < 0 && currentIndex > 0) {
          // Zoom in
          setZoomLevel(levels[currentIndex - 1]);
        } else if (e.deltaY > 0 && currentIndex < levels.length - 1) {
          // Zoom out
          setZoomLevel(levels[currentIndex + 1]);
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [zoomLevel]);

  useEffect(() => {
    const mockData = createMockInventories();
    setInventories(mockData);
    
    // Parse inventory IDs from URL parameters if any
    const urlParams = new URLSearchParams(window.location.search);
    const inventoryIds = urlParams.get('inventories')?.split(',') || [];
    setSelectedCount(inventoryIds.length || mockData.length);
  }, []);

  const toggleExpansion = (inventoryId: string) => {
    setInventories(prev => 
      prev.map(inv => 
        inv.id === inventoryId 
          ? { ...inv, expanded: !inv.expanded }
          : inv
      )
    );
  };

  // Generate timeline columns based on zoom level
  const getTimelineColumns = () => {
    const columns = [];
    const today = new Date();
    const startDate = new Date(today);

    switch (zoomLevel) {
      case 'minute':
        startDate.setHours(today.getHours() - 2, 0, 0, 0); // Start 2 hours before
        for (let i = 0; i < 480; i++) { // 8 hours of minutes
          const date = new Date(startDate);
          date.setMinutes(startDate.getMinutes() + i);
          columns.push({
            date: new Date(date),
            label: date.getMinutes().toString().padStart(2, '0'),
            width: 20
          });
        }
        break;
      case 'hour':
        startDate.setDate(today.getDate() - 3); // Start 3 days before
        startDate.setHours(0, 0, 0, 0);
        for (let i = 0; i < 168; i++) { // 7 days of hours
          const date = new Date(startDate);
          date.setHours(startDate.getHours() + i);
          columns.push({
            date: new Date(date),
            label: date.getHours().toString().padStart(2, '0'),
            width: 30
          });
        }
        break;
      case 'day':
        startDate.setDate(1); // Start of current month
        startDate.setMonth(today.getMonth() - 1); // Show 1 month before
        for (let i = 0; i < 90; i++) { // 3 months of days
          const date = new Date(startDate);
          date.setDate(startDate.getDate() + i);
          columns.push({
            date: new Date(date),
            label: date.getDate().toString(),
            width: 40
          });
        }
        break;
      case 'week':
        startDate.setDate(1);
        startDate.setMonth(today.getMonth() - 2); // Show 2 months before
        for (let i = 0; i < 24; i++) { // 6 months of weeks
          const date = new Date(startDate);
          date.setDate(startDate.getDate() + (i * 7));
          columns.push({
            date: new Date(date),
            label: `W${Math.ceil(date.getDate() / 7)}`,
            width: 60
          });
        }
        break;
      case 'month':
        startDate.setDate(1);
        startDate.setMonth(today.getMonth() - 6); // Show 6 months before
        for (let i = 0; i < 24; i++) { // 24 months
          const date = new Date(startDate);
          date.setMonth(startDate.getMonth() + i);
          columns.push({
            date: new Date(date),
            label: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
            width: 80
          });
        }
        break;
      case 'quarter':
        startDate.setDate(1);
        startDate.setMonth(0); // Start of current year
        startDate.setFullYear(today.getFullYear() - 1); // Start 1 year before
        for (let i = 0; i < 12; i++) { // 3 years of quarters
          const date = new Date(startDate);
          date.setMonth(startDate.getMonth() + (i * 3));
          columns.push({
            date: new Date(date),
            label: `Q${Math.floor(date.getMonth() / 3) + 1} ${date.getFullYear().toString().slice(-2)}`,
            width: 100
          });
        }
        break;
      case 'year':
        startDate.setDate(1);
        startDate.setMonth(0);
        startDate.setFullYear(today.getFullYear() - 5); // Start 5 years before
        for (let i = 0; i < 15; i++) { // 15 years
          const date = new Date(startDate);
          date.setFullYear(startDate.getFullYear() + i);
          columns.push({
            date: new Date(date),
            label: date.getFullYear().toString(),
            width: 120
          });
        }
        break;
    }
    return columns;
  };

  const timelineColumns = getTimelineColumns();
  const totalWidth = timelineColumns.reduce((sum, col) => sum + col.width, 0);

  // Calculate campaign block positioning
  const getCampaignStyle = (campaign: CampaignBlock) => {
    const startCol = timelineColumns.findIndex(col => {
      if (zoomLevel === 'year') {
        return col.date.getFullYear() === campaign.startDate.getFullYear();
      } else if (zoomLevel === 'quarter') {
        return Math.floor(col.date.getMonth() / 3) === Math.floor(campaign.startDate.getMonth() / 3) &&
               col.date.getFullYear() === campaign.startDate.getFullYear();
      } else if (zoomLevel === 'month') {
        return col.date.getMonth() === campaign.startDate.getMonth() && 
               col.date.getFullYear() === campaign.startDate.getFullYear();
      } else if (zoomLevel === 'week') {
        const weekStart = new Date(col.date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return campaign.startDate >= weekStart && campaign.startDate <= weekEnd;
      } else if (zoomLevel === 'day') {
        return col.date.toDateString() === campaign.startDate.toDateString();
      } else if (zoomLevel === 'hour') {
        return col.date.getDate() === campaign.startDate.getDate() &&
               col.date.getMonth() === campaign.startDate.getMonth() &&
               col.date.getHours() === campaign.startDate.getHours();
      } else if (zoomLevel === 'minute') {
        return col.date.getHours() === campaign.startDate.getHours() &&
               col.date.getMinutes() === campaign.startDate.getMinutes();
      }
      return false;
    });

    const endCol = timelineColumns.findIndex(col => {
      if (zoomLevel === 'year') {
        return col.date.getFullYear() === campaign.endDate.getFullYear();
      } else if (zoomLevel === 'quarter') {
        return Math.floor(col.date.getMonth() / 3) === Math.floor(campaign.endDate.getMonth() / 3) &&
               col.date.getFullYear() === campaign.endDate.getFullYear();
      } else if (zoomLevel === 'month') {
        return col.date.getMonth() === campaign.endDate.getMonth() && 
               col.date.getFullYear() === campaign.endDate.getFullYear();
      } else if (zoomLevel === 'week') {
        const weekStart = new Date(col.date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return campaign.endDate >= weekStart && campaign.endDate <= weekEnd;
      } else if (zoomLevel === 'day') {
        return col.date.toDateString() === campaign.endDate.toDateString();
      } else if (zoomLevel === 'hour') {
        return col.date.getDate() === campaign.endDate.getDate() &&
               col.date.getMonth() === campaign.endDate.getMonth() &&
               col.date.getHours() === campaign.endDate.getHours();
      } else if (zoomLevel === 'minute') {
        return col.date.getHours() === campaign.endDate.getHours() &&
               col.date.getMinutes() === campaign.endDate.getMinutes();
      }
      return false;
    });

    if (startCol === -1) return { display: 'none' };

    const columnWidth = timelineColumns[0]?.width || 80;
    const left = startCol * columnWidth;
    const width = (endCol !== -1 ? (endCol - startCol + 1) : 1) * columnWidth - 2;

    // Apply SAB/GB visual styling
    let backgroundColor = campaign.color;
    let border = 'none';
    
    if (campaign.bonusType === 'SAB') {
      backgroundColor = '#fef3c7'; // Light yellow background
      border = '2px dashed #fbbf24'; // Yellow dashed border
    } else if (campaign.bonusType === 'GB') {
      backgroundColor = '#f3f4f6'; // Grey background
    }

    return {
      position: 'absolute' as const,
      left: `${left}px`,
      width: `${Math.max(width, 40)}px`,
      height: '28px',
      backgroundColor,
      color: campaign.bonusType ? '#374151' : 'white', // Dark text for SAB/GB, white for others
      borderRadius: '3px',
      padding: '2px 6px',
      fontSize: '11px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      cursor: 'pointer',
      zIndex: 2,
      opacity: campaign.status === 'pending' ? 0.8 : 1,
      border: campaign.status === 'pending' ? '1px dashed rgba(255,255,255,0.6)' : border,
      top: '1px'
    };
  };

  // Generate consolidated campaigns for inventory level view
  const getConsolidatedCampaigns = (inventory: InventoryItem): CampaignBlock[] => {
    const allCampaigns = inventory.spots.flatMap(spot => spot.campaigns);
    
    // Group campaigns by name and merge overlapping periods
    const campaignGroups = new Map<string, CampaignBlock[]>();
    
    allCampaigns.forEach(campaign => {
      if (!campaignGroups.has(campaign.name)) {
        campaignGroups.set(campaign.name, []);
      }
      campaignGroups.get(campaign.name)!.push(campaign);
    });

    // Create consolidated campaigns with merged date ranges
    const consolidated: CampaignBlock[] = [];
    
    campaignGroups.forEach((campaigns, name) => {
      if (campaigns.length === 0) return;
      
      const startDate = new Date(Math.min(...campaigns.map(c => c.startDate.getTime())));
      const endDate = new Date(Math.max(...campaigns.map(c => c.endDate.getTime())));
      const firstCampaign = campaigns[0];
      
      consolidated.push({
        ...firstCampaign,
        id: `consolidated-${inventory.id}-${name}`,
        startDate,
        endDate,
        details: {
          ...firstCampaign.details,
          dates: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
          duration: `${Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))} days`
        }
      });
    });
    
    return consolidated;
  };

  // Generate all rows (inventories + expanded spots)
  const getAllRows = () => {
    const rows: Array<{
      type: 'inventory' | 'spot';
      data: InventoryItem | Spot;
      parentInventory?: InventoryItem;
      campaigns?: CampaignBlock[];
    }> = [];

    inventories.forEach(inventory => {
      const consolidatedCampaigns = getConsolidatedCampaigns(inventory);
      rows.push({ 
        type: 'inventory', 
        data: inventory,
        campaigns: consolidatedCampaigns
      });
      
      if (inventory.expanded) {
        inventory.spots.forEach(spot => {
          rows.push({ 
            type: 'spot', 
            data: spot,
            parentInventory: inventory,
            campaigns: spot.campaigns
          });
        });
      }
    });

    return rows;
  };

  const allRows = getAllRows();

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (zoomLevel === 'month') {
      newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 3 : -3));
    } else if (zoomLevel === 'week') {
      newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else {
      newDate.setDate(currentDate.getDate() + (direction === 'next' ? 30 : -30));
    }
    setCurrentDate(newDate);
  };

  return (
    <div className="h-screen flex bg-background pb-16">
      {/* Left Panel - Inventory List */}
      <div className="w-80 border-r bg-muted/20 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-background">
          <div className="flex items-center gap-2 mb-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setLocation("/optimise/schedule-based")}
              className="p-1"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold">Digital Avails</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {selectedCount} selected
          </p>
        </div>



        {/* Inventory List */}
        <ScrollArea className="flex-1">
          <div>
            {allRows.map((row, index) => (
              <div 
                key={`${row.type}-${row.data.id}`}
                className={`h-8 flex items-center px-4 border-b border-border/30 text-sm ${
                  row.type === 'inventory' ? 'bg-background hover:bg-muted/50' : 'bg-muted/30 hover:bg-muted/60'
                }`}
                style={{ height: '32px', minHeight: '32px', maxHeight: '32px' }}
              >
                {row.type === 'inventory' ? (
                  <>
                    <input type="checkbox" className="mr-3" defaultChecked />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleExpansion((row.data as InventoryItem).id)}
                      className="h-5 w-5 p-0 mr-2"
                    >
                      {(row.data as InventoryItem).expanded ? (
                        <ChevronDown className="h-3 w-3" />
                      ) : (
                        <ChevronRight className="h-3 w-3" />
                      )}
                    </Button>
                    <span className="font-medium mr-3">{(row.data as InventoryItem).name}</span>
                    <span className="text-muted-foreground truncate">
                      {(row.data as InventoryItem).description}
                    </span>
                  </>
                ) : (
                  <div className="flex items-center ml-8">
                    <div className="w-3 h-3 bg-primary/20 border border-primary/40 rounded-sm mr-3" />
                    <span className="text-muted-foreground">{(row.data as Spot).name}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
      {/* Right Panel - Timeline */}
      <div className="flex-1 flex flex-col">
        {/* Timeline Header */}
        <div className="p-4 border-b bg-background">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Availability Timeline</h3>
            <div className="text-sm text-muted-foreground">
              Current view: {zoomLevel.charAt(0).toUpperCase() + zoomLevel.slice(1)}
            </div>
          </div>
        </div>

        {/* Timeline Grid */}
        <div className="flex-1 overflow-auto">
          <div className="relative" style={{ minWidth: totalWidth }}>
            {/* Column Headers */}
            <div className="sticky top-0 z-10 bg-background border-b">
              <div className="flex">
                {timelineColumns.map((column, index) => (
                  <div 
                    key={index}
                    className="border-r border-border p-2 text-center bg-muted/30"
                    style={{ width: column.width }}
                  >
                    <span className="text-xs font-medium">{column.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline Rows */}
            <div>
              {allRows.map((row, rowIndex) => (
                <div key={`${row.type}-${row.data.id}`} className="relative">
                  {/* Grid Background */}
                  <div className="flex" style={{ height: '32px', minHeight: '32px', maxHeight: '32px' }}>
                    {timelineColumns.map((column, colIndex) => (
                      <div 
                        key={colIndex}
                        className="border-r border-b border-border/30"
                        style={{ width: column.width, height: '32px' }}
                      />
                    ))}
                  </div>

                  {/* Campaign Blocks - Show for both inventory (when collapsed) and spots (when expanded) */}
                  {row.campaigns && row.campaigns.length > 0 && (
                    <div className="absolute inset-0 overflow-hidden" style={{ height: '32px' }}>
                      {row.campaigns.map((campaign) => (
                        <div
                          key={campaign.id}
                          style={getCampaignStyle(campaign)}
                          onMouseEnter={(e) => {
                            setHoveredCampaign(campaign);
                            setHoverPosition({ x: e.clientX, y: e.clientY });
                          }}
                          onMouseLeave={() => setHoveredCampaign(null)}
                          onMouseMove={(e) => {
                            setHoverPosition({ x: e.clientX, y: e.clientY });
                          }}
                        >
                          <span className="truncate">{campaign.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Fixed Footer with Controls and Legends */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border px-6 py-3 z-20">
        <div className="flex items-center justify-between">
          {/* Left: Zoom Controls */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  const levels: ZoomLevel[] = ['minute', 'hour', 'day', 'week', 'month', 'quarter', 'year'];
                  const currentIndex = levels.indexOf(zoomLevel);
                  if (currentIndex > 0) setZoomLevel(levels[currentIndex - 1]);
                }}
                disabled={zoomLevel === 'minute'}
                className="h-8 w-8 p-0"
              >
                <ZoomIn className="h-3 w-3" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  const levels: ZoomLevel[] = ['minute', 'hour', 'day', 'week', 'month', 'quarter', 'year'];
                  const currentIndex = levels.indexOf(zoomLevel);
                  if (currentIndex < levels.length - 1) setZoomLevel(levels[currentIndex + 1]);
                }}
                disabled={zoomLevel === 'year'}
                className="h-8 w-8 p-0"
              >
                <ZoomOut className="h-3 w-3" />
              </Button>
              <span className="text-sm text-muted-foreground">
                {zoomLevel.charAt(0).toUpperCase() + zoomLevel.slice(1)} view
              </span>
            </div>

            {/* Date Navigation */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => navigateDate('prev')}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium px-3 min-w-[120px] text-center">
                {currentDate.toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
              <Button variant="outline" size="sm" onClick={() => navigateDate('next')}>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Center: Availability Status Legends */}
          <div className="flex items-center gap-6">
            <div className="text-sm font-medium text-muted-foreground">Availability Status:</div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-[#fa0000]"></div>
                <span className="text-sm">Roadblock</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-[#3642f5]"></div>
                <span className="text-sm">Booked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span className="text-sm">Hold</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-sm">Reserved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded"></div>
                <span className="text-sm">Partially Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-400 rounded"></div>
                <span className="text-sm">Unavailable</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-100 border-2 border-dashed border-yellow-400 rounded"></div>
                <span className="text-sm">SAB</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-300 rounded"></div>
                <span className="text-sm">GB</span>
              </div>
            </div>
          </div>

          {/* Right: Instructions */}
          <div className="text-xs text-muted-foreground">
            Ctrl + Scroll to zoom
          </div>
        </div>
      </div>
      {/* Campaign Hover Tooltip */}
      {hoveredCampaign && (
        <div 
          className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-xl p-4 max-w-sm"
          style={{ 
            left: hoverPosition.x + 10, 
            top: hoverPosition.y - 10,
            pointerEvents: 'none'
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b pb-2">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: hoveredCampaign.color }}
              />
              <h4 className="font-semibold">{hoveredCampaign.name}</h4>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <span className="text-gray-500 block">Dates:</span>
                <span className="font-medium">{hoveredCampaign.details.dates}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Duration:</span>
                <span className="font-medium">{hoveredCampaign.details.duration}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Advertiser:</span>
                <span className="font-medium">{hoveredCampaign.details.advertiser}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Contract Number:</span>
                <span className="font-medium">{hoveredCampaign.details.contractNumber}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Campaign Status:</span>
                <span className="font-medium">{hoveredCampaign.details.campaignStatus}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Purchase Type:</span>
                <span className="font-medium">{hoveredCampaign.details.purchaseType}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Account Executive:</span>
                <span className="font-medium">{hoveredCampaign.details.accountExecutive}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Spot Length:</span>
                <span className="font-medium">{hoveredCampaign.details.spotLength}</span>
              </div>
              {hoveredCampaign.details.holdUntil && (
                <div>
                  <span className="text-gray-500 block">Hold Until:</span>
                  <span className="font-medium">{hoveredCampaign.details.holdUntil}</span>
                </div>
              )}
              <div>
                <span className="text-gray-500 block">Saturation:</span>
                <span className="font-medium">{hoveredCampaign.details.saturation}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Day Part:</span>
                <span className="font-medium">{hoveredCampaign.details.dayPart}</span>
              </div>
              {hoveredCampaign.bonusType && (
                <div>
                  <span className="text-gray-500 block">Bonus Type:</span>
                  <span className="font-medium">{hoveredCampaign.bonusType}</span>
                </div>
              )}
            </div>

            {/* Media Preview Placeholder */}
            <div className="mt-3 p-2 bg-black rounded text-center">
              <span className="text-white text-xs">No media</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}