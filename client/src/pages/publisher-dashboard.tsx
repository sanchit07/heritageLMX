import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, DollarSign, TrendingUp, Zap, MapPin, Activity, Users, Settings } from "lucide-react";
import GlobalInventoryMap from "@/components/publisher/global-inventory-map";
import RevenueAnalytics from "@/components/publisher/revenue-analytics";
import ProgrammaticHub from "@/components/publisher/programmatic-hub";
import OperationsCenter from "@/components/publisher/operations-center";
import { useQuery } from "@tanstack/react-query";

interface GlobalMetrics {
  totalRevenue: number;
  dailyRevenue: number;
  globalFillRate: number;
  activeScreens: number;
  activeCampaigns: number;
  programmaticRevenue: number;
  alertsCount: number;
  marketsOperating: number;
}

interface MarketData {
  region: string;
  revenue: number;
  fillRate: number;
  screens: number;
  growth: number;
}

export default function PublisherDashboard() {
  const [selectedTimeRange, setSelectedTimeRange] = useState("24h");
  
  // Fetch global metrics
  const { data: metrics } = useQuery<GlobalMetrics>({
    queryKey: ['/api/publisher/metrics', selectedTimeRange],
    queryFn: () => fetch(`/api/publisher/metrics?range=${selectedTimeRange}`).then(res => res.json()),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch market performance data
  const { data: marketData } = useQuery<MarketData[]>({
    queryKey: ['/api/publisher/markets'],
    queryFn: () => fetch('/api/publisher/markets').then(res => res.json()),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Globe className="h-8 w-8 text-red-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Global Publisher Dashboard</h1>
              <p className="text-sm text-gray-500">Real-time OOH inventory management</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <select 
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
            
            {metrics?.alertsCount && metrics.alertsCount > 0 && (
              <Badge variant="destructive" className="animate-pulse">
                {metrics.alertsCount} Alerts
              </Badge>
            )}
            
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </header>

      {/* Global Metrics Overview */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Global Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? formatCurrency(metrics.totalRevenue) : '--'}
              </div>
              <p className="text-xs text-muted-foreground">
                +{metrics ? formatCurrency(metrics.dailyRevenue) : '--'} today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fill Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? formatPercentage(metrics.globalFillRate) : '--'}
              </div>
              <p className="text-xs text-muted-foreground">
                Across {metrics?.activeScreens || '--'} screens
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics?.activeCampaigns || '--'}
              </div>
              <p className="text-xs text-muted-foreground">
                In {metrics?.marketsOperating || '--'} markets
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Programmatic Revenue</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? formatCurrency(metrics.programmaticRevenue) : '--'}
              </div>
              <p className="text-xs text-muted-foreground">
                {metrics ? formatPercentage((metrics.programmaticRevenue / metrics.totalRevenue) * 100) : '--'} of total
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="inventory">Global Inventory</TabsTrigger>
            <TabsTrigger value="revenue">Revenue Analytics</TabsTrigger>
            <TabsTrigger value="programmatic">Programmatic Hub</TabsTrigger>
            <TabsTrigger value="operations">Operations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Market Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Market Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {marketData?.map((market) => (
                      <div key={market.region} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{market.region}</p>
                          <p className="text-sm text-gray-500">{market.screens} screens</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(market.revenue)}</p>
                          <div className="flex items-center space-x-2">
                            <p className="text-sm text-gray-500">{formatPercentage(market.fillRate)}</p>
                            <Badge variant={market.growth >= 0 ? "default" : "destructive"} className="text-xs">
                              {market.growth >= 0 ? '+' : ''}{formatPercentage(market.growth)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium">New campaign launched in Tokyo</p>
                        <p className="text-xs text-gray-500">2 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium">Programmatic deal won - Times Square</p>
                        <p className="text-xs text-gray-500">5 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium">Maintenance scheduled - London Network</p>
                        <p className="text-xs text-gray-500">12 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium">Screen offline alert - Sydney CBD</p>
                        <p className="text-xs text-gray-500">18 minutes ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventory">
            <GlobalInventoryMap />
          </TabsContent>

          <TabsContent value="revenue">
            <RevenueAnalytics timeRange={selectedTimeRange} />
          </TabsContent>

          <TabsContent value="programmatic">
            <ProgrammaticHub />
          </TabsContent>

          <TabsContent value="operations">
            <OperationsCenter />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}