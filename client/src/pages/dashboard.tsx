import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, User, TrendingUp, FileText, Users, Package, Eye } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import type { Campaign } from "@shared/schema";

const earningsData = [
  { month: 'Jan', earnings: 150000 },
  { month: 'Feb', earnings: 220000 },
  { month: 'Mar', earnings: 180000 },
  { month: 'Apr', earnings: 120000 },
  { month: 'May', earnings: 140000 },
  { month: 'Jun', earnings: 160000 },
  { month: 'Jul', earnings: 280000 },
];

export default function DashboardPage() {
  const { data: campaigns = [], isLoading } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const totalEarnings = {
    thisMonth: 12617904,
    thisYear: 350821072328,
    lifetime: 378726797654
  };

  const proposalStats = {
    approved: 605,
    pending: 57,
    delivered: 253,
    rejected: 219,
    revenue: 378726797
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-mw-red text-xl font-semibold">Dashboard</span>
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
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Earnings Overview */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">EARNINGS OVERVIEW</h2>
                <p className="text-sm text-gray-500">Year by Company</p>
              </div>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                View More
              </Button>
            </div>

            {/* Earnings Cards */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              <Card className="border-blue-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-blue-600">MONTH TO DATE TOTAL</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    USD {totalEarnings.thisMonth.toLocaleString()}.00
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-blue-600">QUARTER TO DATE TOTAL</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    USD {totalEarnings.thisYear.toLocaleString()}.328
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-blue-600">YEAR TO DATE TOTAL</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    USD {totalEarnings.lifetime.toLocaleString()}.654
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Chart */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={earningsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Bar dataKey="earnings" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sales Performance & Proposal Overview */}
          <div className="grid grid-cols-2 gap-6">
            {/* Sales Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">SALES PERFORMANCE</CardTitle>
                <div className="flex space-x-4 text-sm">
                  <span className="text-gray-600">JAN 01/2024 - JUN 01/2024</span>
                  <span className="text-blue-600">Digital</span>
                  <span className="text-gray-600">All Brands</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="text-gray-400 text-sm">Performance metrics will be displayed here</div>
                </div>
              </CardContent>
            </Card>

            {/* Proposal Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">PROPOSAL OVERVIEW</CardTitle>
                <p className="text-sm text-gray-500">Campaign - Sales Performance Report</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <FileText className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold text-blue-600">{proposalStats.approved}</div>
                    <div className="text-xs text-gray-500">Approved Proposals</div>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <FileText className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="text-2xl font-bold text-orange-600">{proposalStats.pending}</div>
                    <div className="text-xs text-gray-500">Pending Proposals</div>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Package className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="text-2xl font-bold text-green-600">{proposalStats.delivered}</div>
                    <div className="text-xs text-gray-500">Delivered</div>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <FileText className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="text-2xl font-bold text-red-600">{proposalStats.rejected}</div>
                    <div className="text-xs text-gray-500">Rejected</div>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="text-lg font-bold text-purple-600">{proposalStats.revenue.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">Sales</div>
                  </div>
                </div>
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">
                    View More
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Clients and Campaigns */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">CLIENTS AND CAMPAIGNS</CardTitle>
              <div className="flex space-x-4">
                <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">Campaigns</Badge>
                <Badge variant="outline">Clients</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-3">Campaign Name</th>
                      <th className="pb-3">Created Date</th>
                      <th className="pb-3">Campaign</th>
                      <th className="pb-3">Date End</th>
                      <th className="pb-3">End Date</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {campaigns.slice(0, 4).map((campaign) => (
                      <tr key={campaign.id} className="border-b border-gray-100">
                        <td className="py-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                              <span className="text-green-600 text-xs font-medium">AC</span>
                            </div>
                            <span>{campaign.name}</span>
                          </div>
                        </td>
                        <td className="py-3 text-gray-600">Jan 15, 2024</td>
                        <td className="py-3 text-gray-600">{campaign.dealType}</td>
                        <td className="py-3 text-gray-600">Mar 30, 2024</td>
                        <td className="py-3 text-gray-600">Apr 15, 2024</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 text-center">
                  <Button variant="outline" className="text-red-500 border-red-200">
                    View all campaigns
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inventory Earnings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">INVENTORY EARNINGS</CardTitle>
              <Badge variant="outline">Digital</Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-red-500 text-white p-6 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm opacity-90">Digital Billboards</div>
                      <div className="text-2xl font-bold">Total Inventory</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <img 
                      src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=60&h=40&fit=crop&crop=center" 
                      alt="Billboard" 
                      className="w-15 h-10 rounded object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-medium">Digital Billboard</div>
                      <div className="text-sm text-gray-500">A-Site</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">USD 23,540,600.54</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img 
                      src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=60&h=40&fit=crop&crop=center" 
                      alt="Billboard" 
                      className="w-15 h-10 rounded object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-medium">Static Unit 1</div>
                      <div className="text-sm text-gray-500">B-Site</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">USD 18,500,400.5</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <img 
                      src="https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=60&h=40&fit=crop&crop=center" 
                      alt="Billboard" 
                      className="w-15 h-10 rounded object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-medium">Static 2 Big Board</div>
                      <div className="text-sm text-gray-500">C-Site</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">USD 8,543,725</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}