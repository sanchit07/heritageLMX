import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, TrendingDown, DollarSign, BarChart3, PieChart, Target } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface RevenueData {
  date: string;
  totalRevenue: number;
  programmaticRevenue: number;
  directRevenue: number;
  fillRate: number;
}

interface RegionRevenue {
  region: string;
  revenue: number;
  growth: number;
  fillRate: number;
  programmaticShare: number;
}

interface ScreenTypeRevenue {
  type: string;
  revenue: number;
  percentage: number;
  color: string;
}

interface RevenueAnalyticsProps {
  timeRange: string;
}

export default function RevenueAnalytics({ timeRange }: RevenueAnalyticsProps) {
  const [selectedMetric, setSelectedMetric] = useState("revenue");
  const [selectedRegion, setSelectedRegion] = useState("all");

  // Fetch revenue trend data
  const { data: revenueData } = useQuery<RevenueData[]>({
    queryKey: ['/api/publisher/revenue/trend', timeRange],
    queryFn: () => fetch(`/api/publisher/revenue/trend?range=${timeRange}`).then(res => res.json()),
  });

  // Fetch regional revenue data
  const { data: regionData } = useQuery<RegionRevenue[]>({
    queryKey: ['/api/publisher/revenue/regions'],
    queryFn: () => fetch('/api/publisher/revenue/regions').then(res => res.json()),
  });

  // Fetch screen type revenue breakdown
  const { data: screenTypeData } = useQuery<ScreenTypeRevenue[]>({
    queryKey: ['/api/publisher/revenue/screen-types'],
    queryFn: () => fetch('/api/publisher/revenue/screen-types').then(res => res.json()),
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

  // Calculate key metrics
  const totalRevenue = revenueData?.reduce((sum, d) => sum + d.totalRevenue, 0) || 0;
  const programmaticRevenue = revenueData?.reduce((sum, d) => sum + d.programmaticRevenue, 0) || 0;
  const averageFillRate = revenueData?.reduce((sum, d) => sum + d.fillRate, 0) / (revenueData?.length || 1) || 0;
  const programmaticShare = totalRevenue > 0 ? (programmaticRevenue / totalRevenue) * 100 : 0;

  // Growth calculation (compare first and last data points)
  const revenueGrowth = revenueData && revenueData.length > 1 
    ? ((revenueData[revenueData.length - 1].totalRevenue - revenueData[0].totalRevenue) / revenueData[0].totalRevenue) * 100
    : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              {revenueGrowth >= 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-green-500">+{formatPercentage(revenueGrowth)}</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500" />
                  <span className="text-red-500">{formatPercentage(revenueGrowth)}</span>
                </>
              )}
              <span>vs previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programmatic Share</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(programmaticShare)}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(programmaticRevenue)} programmatic
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Fill Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(averageFillRate)}</div>
            <p className="text-xs text-muted-foreground">
              Across all inventory
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue per Screen</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalRevenue / (regionData?.reduce((sum, r) => sum + 100, 0) || 1))}
            </div>
            <p className="text-xs text-muted-foreground">
              Daily average
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Revenue Trend</CardTitle>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Total Revenue</SelectItem>
                  <SelectItem value="programmatic">Programmatic Revenue</SelectItem>
                  <SelectItem value="fillRate">Fill Rate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {selectedMetric === 'fillRate' ? (
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
                    <Line 
                      type="monotone" 
                      dataKey="fillRate" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6' }}
                    />
                  </LineChart>
                ) : (
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Area 
                      type="monotone" 
                      dataKey={selectedMetric === 'revenue' ? 'totalRevenue' : 'programmaticRevenue'}
                      stroke="#dc2626" 
                      fill="#dc2626" 
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Screen Type Revenue Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Screen Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={screenTypeData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="revenue"
                    label={({ type, percentage }) => `${type} ${percentage}%`}
                  >
                    {screenTypeData?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Regional Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Regional Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {regionData?.map((region) => (
              <div key={region.region} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <h3 className="font-semibold">{region.region}</h3>
                    <Badge variant={region.growth >= 0 ? "default" : "destructive"}>
                      {region.growth >= 0 ? '+' : ''}{formatPercentage(region.growth)}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-6 mt-2 text-sm text-gray-600">
                    <span>Fill Rate: {formatPercentage(region.fillRate)}</span>
                    <span>Programmatic: {formatPercentage(region.programmaticShare)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold">{formatCurrency(region.revenue)}</div>
                  <div className="text-sm text-gray-600">24h revenue</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Revenue Optimization Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2" />
            AI Revenue Optimization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Optimization Opportunities</h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Increase programmatic pricing in Asia-Pacific</p>
                    <p className="text-xs text-gray-600">Potential +12% revenue increase</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Optimize fill rates during off-peak hours</p>
                    <p className="text-xs text-gray-600">Target 15% improvement</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Digital screen upgrade ROI analysis</p>
                    <p className="text-xs text-gray-600">3 locations identified</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Performance Alerts</h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Europe revenue 8% below target</p>
                    <p className="text-xs text-gray-600">Investigation recommended</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Transit inventory underperforming</p>
                    <p className="text-xs text-gray-600">Consider pricing adjustment</p>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <Button className="w-full" size="sm">
                  <Target className="h-4 w-4 mr-2" />
                  Apply AI Recommendations
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}