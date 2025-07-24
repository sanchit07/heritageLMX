import { Router } from "express";

const router = Router();

// Mock data for publisher dashboard
const mockGlobalMetrics = {
  totalRevenue: 2847500,
  dailyRevenue: 125000,
  globalFillRate: 78.5,
  activeScreens: 12547,
  activeCampaigns: 342,
  programmaticRevenue: 1420000,
  alertsCount: 3,
  marketsOperating: 28
};

const mockMarketData = [
  { region: "North America", revenue: 1250000, fillRate: 82.3, screens: 4200, growth: 12.5 },
  { region: "Europe", revenue: 980000, fillRate: 75.8, screens: 3800, growth: 8.7 },
  { region: "Asia-Pacific", revenue: 617500, fillRate: 79.2, screens: 4547, growth: 18.2 },
  { region: "Latin America", revenue: 0, fillRate: 0, screens: 0, growth: 0 }
];

const mockInventoryLocations = [
  {
    id: "loc-001",
    name: "Times Square Digital Board",
    city: "New York",
    country: "USA",
    region: "North America",
    latitude: 40.7589,
    longitude: -73.9851,
    screenType: "Digital" as const,
    status: "Active" as const,
    fillRate: 95.2,
    revenue24h: 8500,
    campaignsActive: 12,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "loc-002", 
    name: "Piccadilly Circus LED",
    city: "London",
    country: "UK",
    region: "Europe",
    latitude: 51.5101,
    longitude: -0.1347,
    screenType: "Digital" as const,
    status: "Active" as const,
    fillRate: 88.7,
    revenue24h: 6200,
    campaignsActive: 8,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "loc-003",
    name: "Shibuya Crossing Billboard",
    city: "Tokyo", 
    country: "Japan",
    region: "Asia-Pacific",
    latitude: 35.6598,
    longitude: 139.7006,
    screenType: "Digital" as const,
    status: "Maintenance" as const,
    fillRate: 0,
    revenue24h: 0,
    campaignsActive: 0,
    lastUpdated: new Date().toISOString()
  }
];

const mockMarketSummaries = [
  {
    region: "North America",
    totalScreens: 4200,
    activeScreens: 4180,
    fillRate: 82.3,
    revenue: 1250000,
    alerts: 1
  },
  {
    region: "Europe", 
    totalScreens: 3800,
    activeScreens: 3760,
    fillRate: 75.8,
    revenue: 980000,
    alerts: 2
  },
  {
    region: "Asia-Pacific",
    totalScreens: 4547,
    activeScreens: 4520,
    fillRate: 79.2,
    revenue: 617500,
    alerts: 0
  }
];

// Dashboard metrics endpoint
router.get('/metrics', (req, res) => {
  res.json(mockGlobalMetrics);
});

// Market performance data
router.get('/markets', (req, res) => {
  res.json(mockMarketData);
});

// Inventory locations for map
router.get('/inventory/locations', (req, res) => {
  res.json(mockInventoryLocations);
});

// Market summaries for inventory page
router.get('/inventory/markets', (req, res) => {
  res.json(mockMarketSummaries);
});

// Revenue trend data
router.get('/revenue/trend', (req, res) => {
  const mockRevenueData = Array.from({ length: 24 }, (_, i) => ({
    date: `${String(i).padStart(2, '0')}:00`,
    totalRevenue: Math.floor(Math.random() * 50000) + 30000,
    programmaticRevenue: Math.floor(Math.random() * 25000) + 15000,
    directRevenue: Math.floor(Math.random() * 25000) + 15000,
    fillRate: Math.floor(Math.random() * 30) + 60
  }));
  
  res.json(mockRevenueData);
});

// Regional revenue data
router.get('/revenue/regions', (req, res) => {
  const mockRegionRevenue = [
    { region: "North America", revenue: 125000, growth: 12.5, fillRate: 82.3, programmaticShare: 52.8 },
    { region: "Europe", revenue: 98000, growth: 8.7, fillRate: 75.8, programmaticShare: 48.2 },
    { region: "Asia-Pacific", revenue: 61750, growth: 18.2, fillRate: 79.2, programmaticShare: 65.1 }
  ];
  
  res.json(mockRegionRevenue);
});

// Screen type revenue data
router.get('/revenue/screen-types', (req, res) => {
  const mockScreenTypeData = [
    { type: "Digital", revenue: 180000, percentage: 60, color: "#dc2626" },
    { type: "Static", revenue: 75000, percentage: 25, color: "#3b82f6" },
    { type: "Transit", revenue: 30000, percentage: 10, color: "#10b981" },
    { type: "Retail", revenue: 15000, percentage: 5, color: "#f59e0b" }
  ];
  
  res.json(mockScreenTypeData);
});

// Programmatic metrics
router.get('/programmatic/metrics', (req, res) => {
  const mockProgrammaticMetrics = {
    totalBids: 845230,
    winRate: 23.5,
    avgCPM: 8.45,
    revenue24h: 142000,
    fillRate: 67.8,
    activeDSPs: 12
  };
  
  res.json(mockProgrammaticMetrics);
});

// Operations alerts
router.get('/operations/alerts', (req, res) => {
  const mockAlerts = [
    {
      id: "alert-001",
      type: "Critical" as const,
      title: "Screen Offline - Times Square",
      description: "Primary display unit not responding to CMS commands",
      location: "Times Square, New York",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      status: "Active" as const,
      assignedTo: "Tech Team NYC"
    },
    {
      id: "alert-002", 
      type: "Warning" as const,
      title: "Low Fill Rate Alert",
      description: "Transit network fill rate below 60% threshold",
      location: "London Underground Network",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      status: "Acknowledged" as const,
      assignedTo: "Operations London"
    }
  ];
  
  res.json(mockAlerts);
});

// Maintenance tasks
router.get('/operations/maintenance', (req, res) => {
  const mockMaintenanceTasks = [
    {
      id: "maint-001",
      type: "Emergency" as const,
      title: "LED Panel Replacement",
      location: "Times Square Digital Board",
      priority: "High" as const,
      status: "In Progress" as const,
      assignedTechnician: "John Smith",
      scheduledDate: new Date().toISOString(),
      estimatedDuration: "4 hours"
    }
  ];
  
  res.json(mockMaintenanceTasks);
});

// Technician status
router.get('/operations/technicians', (req, res) => {
  const mockTechnicians = [
    {
      id: "tech-001",
      name: "John Smith",
      status: "On Site" as const,
      currentLocation: "Times Square, NYC",
      tasksCompleted: 3,
      tasksActive: 1,
      lastUpdate: new Date().toISOString()
    },
    {
      id: "tech-002",
      name: "Sarah Johnson",
      status: "Available" as const,
      currentLocation: "Manhattan Office",
      tasksCompleted: 5,
      tasksActive: 0,
      lastUpdate: new Date().toISOString()
    }
  ];
  
  res.json(mockTechnicians);
});

// Compliance items
router.get('/operations/compliance', (req, res) => {
  const mockCompliance = [
    {
      id: "comp-001",
      type: "Regulatory" as const,
      title: "GDPR Data Processing Review",
      market: "European Union",
      status: "Under Review" as const,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
      priority: "High" as const
    }
  ];
  
  res.json(mockCompliance);
});

export default router;