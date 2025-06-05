import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, User, ArrowLeft, Download, Send, Eye } from "lucide-react";
import { useLocation } from "wouter";
import type { Campaign } from "@shared/schema";

export default function ReviewCampaignPage() {
  const [, setLocation] = useLocation();

  // In a real app, you'd get the campaign ID from the URL params
  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const campaign = campaigns?.[0]; // Using first campaign for demo

  if (!campaign) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setLocation("/campaigns")}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span className="text-mw-red text-xl font-semibold">Campaign Review</span>
            </div>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
              <div className="text-xs text-gray-500">Powered by Translate</div>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">1</div>
              </div>
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Action Buttons */}
        <div className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex space-x-3">
            <Button className="bg-mw-blue hover:bg-blue-600 text-white">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button className="bg-mw-blue hover:bg-blue-600 text-white">
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
            <Button className="bg-mw-blue hover:bg-blue-600 text-white">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button variant="outline" className="border-mw-blue text-mw-blue hover:bg-blue-50">
              Copy Link
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto">
          {/* Campaign Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{campaign.name}</h1>
            <p className="text-gray-600">Campaign Review and Proposal</p>
          </div>

          {/* City Image Section */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="w-full h-64 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <div className="text-center text-white">
                  <h3 className="text-3xl font-bold mb-2">Times Square</h3>
                  <p className="text-lg">New York City</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Campaign Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Campaign Information */}
            <Card>
              <CardHeader className="bg-mw-red text-white">
                <CardTitle>Campaign Information</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-500">Campaign Name</label>
                      <p className="font-medium">{campaign.name}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Client</label>
                      <p className="font-medium">{campaign.client}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Agency</label>
                      <p className="font-medium">{campaign.agency}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Deal Type</label>
                      <p className="font-medium">{campaign.dealType}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Start Date</label>
                      <p className="font-medium">{campaign.startDate}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">End Date</label>
                      <p className="font-medium">{campaign.endDate}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Budget Information */}
            <Card>
              <CardHeader className="bg-gray-100">
                <CardTitle className="text-gray-800">Budget Information</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-500">Total Budget</label>
                      <p className="font-medium text-xl">$50,000</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Spent</label>
                      <p className="font-medium text-xl">$12,000</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Remaining</label>
                      <p className="font-medium text-xl">$38,000</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">CPM</label>
                      <p className="font-medium text-xl">$5.50</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card className="mb-6">
            <CardHeader className="bg-mw-blue text-white">
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-4 gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-mw-blue">1.2M</p>
                  <p className="text-sm text-gray-500">Impressions</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-mw-blue">15,420</p>
                  <p className="text-sm text-gray-500">Clicks</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-mw-blue">1.28%</p>
                  <p className="text-sm text-gray-500">CTR</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-mw-blue">342</p>
                  <p className="text-sm text-gray-500">Conversions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Audience Demographics */}
          <Card className="mb-6">
            <CardHeader className="bg-mw-blue text-white">
              <CardTitle>Audience Demographics</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Age Groups</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>18-24</span>
                      <span className="font-medium">25%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>25-34</span>
                      <span className="font-medium">35%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>35-44</span>
                      <span className="font-medium">25%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>45+</span>
                      <span className="font-medium">15%</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Gender</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Male</span>
                      <span className="font-medium">52%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Female</span>
                      <span className="font-medium">48%</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Top Locations</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>New York</span>
                      <span className="font-medium">40%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Los Angeles</span>
                      <span className="font-medium">25%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Chicago</span>
                      <span className="font-medium">20%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Other</span>
                      <span className="font-medium">15%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charts Section */}
          <Card className="mb-6">
            <CardHeader className="bg-mw-red text-white">
              <CardTitle>Performance Charts</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-4">Daily Impressions</h4>
                  <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">Chart Placeholder</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-4">Click Through Rate</h4>
                  <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">Chart Placeholder</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Map */}
          <Card className="mb-6">
            <CardHeader className="bg-mw-blue text-white">
              <CardTitle>Campaign Locations</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">Interactive Map Placeholder</span>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader className="bg-mw-blue text-white">
              <CardTitle>Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400">
                  <h5 className="font-semibold">Optimize Timing</h5>
                  <p className="text-sm text-gray-600">Consider adjusting ad scheduling to peak hours (6-9 PM) for better engagement.</p>
                </div>
                <div className="p-4 bg-blue-50 border-l-4 border-blue-400">
                  <h5 className="font-semibold">Audience Expansion</h5>
                  <p className="text-sm text-gray-600">Expand to similar demographics in nearby metropolitan areas.</p>
                </div>
                <div className="p-4 bg-green-50 border-l-4 border-green-400">
                  <h5 className="font-semibold">Budget Reallocation</h5>
                  <p className="text-sm text-gray-600">Shift 20% of budget to high-performing age group (25-34).</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}