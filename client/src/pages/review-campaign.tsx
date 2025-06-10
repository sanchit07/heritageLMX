import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Download, Share2, Edit, MapPin, Bell, User } from "lucide-react";
import { useLocation } from "wouter";
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { Campaign } from "@shared/schema";

export default function ReviewCampaignPage() {
  const [, setLocation] = useLocation();

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const campaign = campaigns?.[0];

  // Sample data matching the proposal format
  const campaignData = {
    id: campaign?.id || 1306,
    name: campaign?.name || "Campaign_1306", 
    dealType: campaign?.dealType || "Campaign",
    startDate: "Jun 10, 2025",
    endDate: "Jul 09, 2025",
    planning: "Sanchit",
    status: "Booking Draft",
    estimation: {
      impressions: 5738690,
      uniqueReach: 727400,
      eCPM: 2.52,
      avgFreq: 7.89,
      totalSpots: null,
      totalPrice: 14487
    },
    overheadExpense: {
      productionCost: 0,
      installationCost: 0
    }
  };

  const audienceData = [
    { name: "25-34", value: 35, color: "#0088FE" },
    { name: "35-44", value: 28, color: "#00C49F" },
    { name: "18-24", value: 20, color: "#FFBB28" },
    { name: "45-54", value: 12, color: "#FF8042" },
    { name: "55+", value: 5, color: "#8884D8" }
  ];

  const performanceData = [
    { location: "Times Square", impressions: 1500000, reach: 200000, cpm: 2.8 },
    { location: "Central Park", impressions: 800000, reach: 120000, cpm: 2.2 },
    { location: "Brooklyn Bridge", impressions: 1200000, reach: 180000, cpm: 2.5 },
    { location: "Manhattan", impressions: 950000, reach: 140000, cpm: 2.4 },
    { location: "Queens", impressions: 680000, reach: 95000, cpm: 2.1 }
  ];

  const inventoryDetails = [
    {
      id: 1,
      name: "Digital LED Times Square",
      location: "Times Square, NY",
      type: "Digital",
      size: "14x48 ft",
      impressions: 1500000,
      reach: 200000,
      schedule: "24/7",
      price: 3500
    },
    {
      id: 2,
      name: "Classic Billboard Central",
      location: "Central Park, NY", 
      type: "Classic",
      size: "12x24 ft",
      impressions: 800000,
      reach: 120000,
      schedule: "Daylight",
      price: 2200
    },
    {
      id: 3,
      name: "Digital Screen Brooklyn",
      location: "Brooklyn Bridge, NY",
      type: "Digital", 
      size: "10x20 ft",
      impressions: 1200000,
      reach: 180000,
      schedule: "6 AM - 11 PM",
      price: 2800
    }
  ];

  if (!campaign) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between bg-white rounded-lg border p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/campaigns")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Campaign_{campaignData.id}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                <span>Deal Type: {campaignData.dealType}</span>
                <span>on {campaignData.startDate} - {campaignData.endDate}</span>
                <span>Planning By: {campaignData.planning}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              {campaignData.status}
            </Badge>
            <Button variant="outline" size="sm">
              <Edit className="w-4 h-4 mr-2" />
              Edit Campaign
            </Button>
            <Button 
              onClick={() => setLocation("/negotiation")}
              className="bg-red-600 hover:bg-red-700"
            >
              Negotiation
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Campaign Overview */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Estimation</h2>
                
                <div className="grid grid-cols-5 gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Impressions (?)</div>
                    <div className="text-2xl font-bold">{campaignData.estimation.impressions.toLocaleString()}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Unique Reach (?)</div>
                    <div className="text-2xl font-bold">{campaignData.estimation.uniqueReach.toLocaleString()}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">eCPM (?)</div>
                    <div className="text-2xl font-bold">MYR {campaignData.estimation.eCPM}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Avg Freq (?)</div>
                    <div className="text-2xl font-bold">{campaignData.estimation.avgFreq}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Total Price (?)</div>
                    <div className="text-2xl font-bold">MYR {campaignData.estimation.totalPrice.toLocaleString()}</div>
                  </div>
                </div>

                <Separator className="my-6" />

                <h3 className="text-lg font-semibold mb-4">Overhead expense</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Production Cost(?)</div>
                    <div className="text-xl font-semibold">MYR {campaignData.overheadExpense.productionCost}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Installation Cost(?)</div>
                    <div className="text-xl font-semibold">MYR {campaignData.overheadExpense.installationCost}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Audience Demographics */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Target Audience Demographics</h2>
                
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Age Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={audienceData}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}%`}
                        >
                          {audienceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-4">Gender Distribution</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span>Male</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-4 bg-gray-200 rounded">
                            <div className="w-20 h-4 bg-blue-600 rounded"></div>
                          </div>
                          <span className="text-sm">62%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Female</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-4 bg-gray-200 rounded">
                            <div className="w-12 h-4 bg-pink-600 rounded"></div>
                          </div>
                          <span className="text-sm">38%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Analytics */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Performance Analytics by Location</h2>
                
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="location" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="impressions" fill="#0088FE" name="Impressions" />
                    <Bar dataKey="reach" fill="#00C49F" name="Reach" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Inventory Details */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Selected Inventory Details</h2>
                
                <div className="space-y-6">
                  {inventoryDetails.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4">
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <h3 className="font-semibold text-lg">{item.name}</h3>
                          <div className="flex items-center gap-1 text-gray-600 mt-1">
                            <MapPin className="w-4 h-4" />
                            <span className="text-sm">{item.location}</span>
                          </div>
                          <Badge variant="outline" className="mt-2">
                            {item.type}
                          </Badge>
                        </div>
                        
                        <div>
                          <div className="text-sm text-gray-600">Size</div>
                          <div className="font-medium">{item.size}</div>
                          <div className="text-sm text-gray-600 mt-2">Schedule</div>
                          <div className="font-medium">{item.schedule}</div>
                        </div>
                        
                        <div>
                          <div className="text-sm text-gray-600">Impressions</div>
                          <div className="font-medium">{item.impressions.toLocaleString()}</div>
                          <div className="text-sm text-gray-600 mt-2">Reach</div>
                          <div className="font-medium">{item.reach.toLocaleString()}</div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Weekly Price</div>
                          <div className="text-xl font-bold text-green-600">MYR {item.price}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Location Map Placeholder */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Inventory Locations</h2>
                
                <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center">
                  <div className="text-center text-gray-600">
                    <MapPin className="w-12 h-12 mx-auto mb-2" />
                    <div className="text-lg font-medium">Interactive Map</div>
                    <div className="text-sm">Showing selected inventory locations</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cost Breakdown */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Cost Breakdown</h2>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-medium">Inventory Costs</span>
                    <span className="font-bold">MYR 12,500</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-medium">Content Management Fees</span>
                    <span className="font-bold">MYR 1,200</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-medium">Platform Fees</span>
                    <span className="font-bold">MYR 500</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-medium">GST (6%)</span>
                    <span className="font-bold">MYR 287</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                    <span className="text-lg font-bold">Total Campaign Cost</span>
                    <span className="text-2xl font-bold text-blue-600">MYR {campaignData.estimation.totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 pb-8">
              <Button variant="outline" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
              <Button variant="outline" size="lg">
                <Share2 className="w-4 h-4 mr-2" />
                Share Proposal
              </Button>
              <Button size="lg" className="bg-green-600 hover:bg-green-700">
                Approve & Book Campaign
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}