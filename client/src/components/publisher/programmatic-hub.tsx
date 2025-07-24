import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, TrendingUp, Target, AlertCircle, CheckCircle, Clock, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ProgrammaticMetrics {
  totalBids: number;
  winRate: number;
  avgCPM: number;
  revenue24h: number;
  fillRate: number;
  activeDSPs: number;
}

interface DSPPerformance {
  name: string;
  bids: number;
  wins: number;
  winRate: number;
  revenue: number;
  avgCPM: number;
  status: 'Connected' | 'Issues' | 'Disconnected';
}

interface DealPerformance {
  id: string;
  name: string;
  type: 'PMP' | 'PG' | 'Open Exchange';
  buyer: string;
  status: 'Active' | 'Paused' | 'Ended';
  fillRate: number;
  revenue: number;
  impressions: number;
  cpm: number;
}

interface BiddingData {
  hour: string;
  bids: number;
  wins: number;
  revenue: number;
}

export default function ProgrammaticHub() {
  const [selectedTimeRange, setSelectedTimeRange] = useState("24h");

  // Fetch programmatic metrics
  const { data: metrics } = useQuery<ProgrammaticMetrics>({
    queryKey: ['/api/publisher/programmatic/metrics', selectedTimeRange],
    queryFn: () => fetch(`/api/publisher/programmatic/metrics?range=${selectedTimeRange}`).then(res => res.json()),
    refetchInterval: 30000,
  });

  // Fetch DSP performance data
  const { data: dspData } = useQuery<DSPPerformance[]>({
    queryKey: ['/api/publisher/programmatic/dsps'],
    queryFn: () => fetch('/api/publisher/programmatic/dsps').then(res => res.json()),
  });

  // Fetch deal performance
  const { data: dealData } = useQuery<DealPerformance[]>({
    queryKey: ['/api/publisher/programmatic/deals'],
    queryFn: () => fetch('/api/publisher/programmatic/deals').then(res => res.json()),
  });

  // Fetch bidding trend data
  const { data: biddingData } = useQuery<BiddingData[]>({
    queryKey: ['/api/publisher/programmatic/bidding-trend', selectedTimeRange],
    queryFn: () => fetch(`/api/publisher/programmatic/bidding-trend?range=${selectedTimeRange}`).then(res => res.json()),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Connected':
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Issues':
      case 'Paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'Disconnected':
      case 'Ended':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Connected':
      case 'Active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'Issues':
      case 'Paused':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'Disconnected':
      case 'Ended':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics ? `${metrics.winRate.toFixed(1)}%` : '--'}
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <Progress value={metrics?.winRate || 0} className="flex-1" />
              <span className="text-xs text-gray-500">{formatNumber(metrics?.totalBids || 0)} bids</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average CPM</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics ? formatCurrency(metrics.avgCPM) : '--'}
            </div>
            <p className="text-xs text-muted-foreground">
              Programmatic revenue: {metrics ? formatCurrency(metrics.revenue24h) : '--'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active DSPs</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.activeDSPs || '--'}
            </div>
            <p className="text-xs text-muted-foreground">
              Fill rate: {metrics ? `${metrics.fillRate.toFixed(1)}%` : '--'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="dsps">DSP Performance</TabsTrigger>
          <TabsTrigger value="deals">Deal Management</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bidding Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Real-Time Bidding Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={biddingData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="bids" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        name="Total Bids"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="wins" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        name="Wins"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Revenue by Hour */}
            <Card>
              <CardHeader>
                <CardTitle>Hourly Revenue Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={biddingData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      <Bar 
                        dataKey="revenue" 
                        fill="#dc2626" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dsps">
          <Card>
            <CardHeader>
              <CardTitle>DSP Performance Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dspData?.map((dsp) => (
                  <div key={dsp.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(dsp.status)}
                      <div>
                        <h3 className="font-semibold">{dsp.name}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>Win Rate: {dsp.winRate.toFixed(1)}%</span>
                          <span>Avg CPM: {formatCurrency(dsp.avgCPM)}</span>
                          <Badge className={getStatusColor(dsp.status)}>{dsp.status}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{formatCurrency(dsp.revenue)}</div>
                      <div className="text-sm text-gray-600">
                        {formatNumber(dsp.wins)}/{formatNumber(dsp.bids)} bids
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deals">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Private Marketplace Deals</CardTitle>
                <Button size="sm">
                  Create New Deal
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Deal Name</th>
                      <th className="text-left p-3">Type</th>
                      <th className="text-left p-3">Buyer</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-right p-3">Fill Rate</th>
                      <th className="text-right p-3">CPM</th>
                      <th className="text-right p-3">Revenue</th>
                      <th className="text-right p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dealData?.map((deal) => (
                      <tr key={deal.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <div>
                            <div className="font-medium">{deal.name}</div>
                            <div className="text-sm text-gray-500">ID: {deal.id}</div>
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline">{deal.type}</Badge>
                        </td>
                        <td className="p-3">{deal.buyer}</td>
                        <td className="p-3">
                          <Badge className={getStatusColor(deal.status)}>{deal.status}</Badge>
                        </td>
                        <td className="p-3 text-right">{deal.fillRate.toFixed(1)}%</td>
                        <td className="p-3 text-right">{formatCurrency(deal.cpm)}</td>
                        <td className="p-3 text-right font-medium">{formatCurrency(deal.revenue)}</td>
                        <td className="p-3 text-right">
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  AI Optimization Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Increase floor prices for premium inventory</p>
                      <p className="text-xs text-gray-600">Estimated +15% revenue increase</p>
                      <Button size="sm" className="mt-2">Apply</Button>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Optimize bid timeout settings</p>
                      <p className="text-xs text-gray-600">Improve win rate by 8%</p>
                      <Button size="sm" variant="outline" className="mt-2">Review</Button>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Create PMP deal for underperforming inventory</p>
                      <p className="text-xs text-gray-600">3 locations identified</p>
                      <Button size="sm" variant="outline" className="mt-2">Create</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-4 w-4 text-red-500 mt-1" />
                    <div>
                      <p className="text-sm font-medium text-red-600">DSP connection timeout - DV360</p>
                      <p className="text-xs text-gray-600">Last 15 minutes - investigating</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-4 w-4 text-yellow-500 mt-1" />
                    <div>
                      <p className="text-sm font-medium text-yellow-600">Low fill rate alert - Transit inventory</p>
                      <p className="text-xs text-gray-600">Below 60% threshold</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-1" />
                    <div>
                      <p className="text-sm font-medium text-green-600">All systems operational</p>
                      <p className="text-xs text-gray-600">99.8% uptime today</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <Button className="w-full" variant="outline">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    View All Alerts
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}