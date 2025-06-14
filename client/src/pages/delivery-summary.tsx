import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Search, Bell, User, ChevronDown, Eye, Download, Calendar, MapPin, TrendingUp, Target, DollarSign } from "lucide-react";
import { useLocation } from "wouter";
import type { Campaign } from "@shared/schema";

export default function DeliverySummaryPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("inventories");

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  // Mock delivery data - in real app this would come from API
  const deliveryData = {
    campaign: {
      name: "Landmark Demo",
      totalAdPlays: { planned: 72360, actual: 0 },
      totalImpressions: { planned: 5063180, actual: 0 },
      totalSpend: { planned: 0, actual: 550000 },
    },
    inventories: [
      {
        id: 1,
        name: "TEST - Times Square, KL",
        location: "Kuala Lumpur",
        type: "Digital",
        plannedAdPlays: 10800,
        actualAdPlays: 0,
        plannedImpressions: 1180200,
        actualImpressions: 0,
        ecpm: 0,
        schedules: [
          {
            id: 1,
            period: "Jul 25 - Jul 31, 2022",
            creative: "Summer Sale Creative A",
            plannedPlays: 2400,
            actualPlays: 0,
            plannedImpressions: 265000,
            actualImpressions: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+1",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+2"
            ]
          },
          {
            id: 2,
            period: "Aug 01 - Aug 15, 2022",
            creative: "Summer Sale Creative B",
            plannedPlays: 3600,
            actualPlays: 0,
            plannedImpressions: 397000,
            actualImpressions: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+3"
            ]
          }
        ]
      },
      {
        id: 2,
        name: "TEST - Jalan Kuching",
        location: "Kuala Lumpur",
        type: "Digital",
        plannedAdPlays: 18200,
        actualAdPlays: 0,
        plannedImpressions: 998100,
        actualImpressions: 0,
        ecpm: 0,
        schedules: [
          {
            id: 1,
            period: "Jul 25 - Aug 31, 2022",
            creative: "Brand Awareness Campaign",
            plannedPlays: 18200,
            actualPlays: 0,
            plannedImpressions: 998100,
            actualImpressions: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+4",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+5",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+6"
            ]
          }
        ]
      },
      {
        id: 3,
        name: "TEST - Jalan Tun Razak",
        location: "Kuala Lumpur",
        type: "Digital",
        plannedAdPlays: 16200,
        actualAdPlays: 0,
        plannedImpressions: 994500,
        actualImpressions: 0,
        ecpm: 0,
        schedules: [
          {
            id: 1,
            period: "Jul 25 - Aug 31, 2022",
            creative: "Product Launch Creative",
            plannedPlays: 16200,
            actualPlays: 0,
            plannedImpressions: 994500,
            actualImpressions: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+7"
            ]
          }
        ]
      },
      {
        id: 4,
        name: "TEST - Federal Highway",
        location: "Petaling",
        type: "Digital",
        plannedAdPlays: 16200,
        actualAdPlays: 0,
        plannedImpressions: 941400,
        actualImpressions: 0,
        ecpm: 0,
        schedules: [
          {
            id: 1,
            period: "Aug 01 - Aug 31, 2022",
            creative: "Highway Campaign Creative",
            plannedPlays: 16200,
            actualPlays: 0,
            plannedImpressions: 941400,
            actualImpressions: 0,
            proofOfPlay: []
          }
        ]
      },
      {
        id: 5,
        name: "TEST - LDP - Kelana Jaya",
        location: "Petaling",
        type: "Digital",
        plannedAdPlays: 12960,
        actualAdPlays: 0,
        plannedImpressions: 948960,
        actualImpressions: 0,
        ecpm: 0,
        schedules: [
          {
            id: 1,
            period: "Jul 25 - Aug 31, 2022",
            creative: "Metro Campaign Creative",
            plannedPlays: 12960,
            actualPlays: 0,
            plannedImpressions: 948960,
            actualImpressions: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+8",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=PoP+Image+9"
            ]
          }
        ]
      }
    ]
  };

  const filteredInventories = deliveryData.inventories.filter(inventory =>
    inventory.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/campaigns/1/review")}
                className="text-gray-600 hover:text-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <span className="text-mw-red text-xl font-semibold">Delivery Summary</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-xs text-gray-500">Quick Navigation</div>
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

        {/* Campaign Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">{deliveryData.campaign.name}</h1>
          
          {/* Tab Navigation */}
          <div className="flex mt-4">
            <button
              onClick={() => setActiveTab("inventories")}
              className={`px-6 py-2 rounded-lg font-medium ${
                activeTab === "inventories"
                  ? "bg-mw-red text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Inventories
            </button>
            <button
              onClick={() => setActiveTab("networks")}
              className={`px-6 py-2 rounded-lg font-medium ml-2 ${
                activeTab === "networks"
                  ? "bg-mw-red text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Networks
            </button>
            <button
              onClick={() => setActiveTab("transit")}
              className={`px-6 py-2 rounded-lg font-medium ml-2 ${
                activeTab === "transit"
                  ? "bg-mw-red text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Transit
            </button>
          </div>
        </div>

        {/* Metrics Overview */}
        <div className="bg-white px-6 py-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Ad Play Metrics */}
            <Card className="border-red-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">Ad Play</h3>
                  <Target className="w-4 h-4 text-mw-red" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-50 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Planned Ad Plays</div>
                    <div className="text-xl font-bold text-mw-red">
                      {deliveryData.campaign.totalAdPlays.planned.toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Actual Ad Plays</div>
                    <div className="text-xl font-bold text-gray-600">
                      {deliveryData.campaign.totalAdPlays.actual.toLocaleString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* OOH Impressions */}
            <Card className="border-red-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">OOH Impressions</h3>
                  <TrendingUp className="w-4 h-4 text-mw-red" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-50 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Planned Impressions</div>
                    <div className="text-xl font-bold text-mw-red">
                      {(deliveryData.campaign.totalImpressions.planned / 1000000).toFixed(1)}M
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Actual Impressions</div>
                    <div className="text-xl font-bold text-gray-600">
                      {deliveryData.campaign.totalImpressions.actual.toLocaleString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Spend */}
            <Card className="border-red-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">Spent</h3>
                  <DollarSign className="w-4 h-4 text-mw-red" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-50 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Total eCPM</div>
                    <div className="text-xl font-bold text-mw-red">MYR 0.00</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Sub-Total</div>
                    <div className="text-xl font-bold text-gray-600">
                      MYR {deliveryData.campaign.totalSpend.actual.toLocaleString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Search and Table */}
        <div className="flex-1 bg-white px-6 pb-6 overflow-auto">
          {/* Search */}
          <div className="mb-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search inventories"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Inventories Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inventory Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Planned Ad Plays
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actual Ad Plays
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Planned Impressions
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actual Impressions
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      eCPM
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInventories.map((inventory) => (
                    <tr key={inventory.id}>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 mr-2">
                            {inventory.type}
                          </Badge>
                          <div className="text-sm font-medium text-gray-900">
                            {inventory.name}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="w-3 h-3 mr-1" />
                          {inventory.location}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {inventory.plannedAdPlays.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {inventory.actualAdPlays.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {inventory.plannedImpressions.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {inventory.actualImpressions.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {inventory.ecpm}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Button size="sm" variant="outline" className="text-blue-600 border-blue-300 hover:bg-blue-50">
                          Daily Summary
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Accordion View */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Delivery by Schedule</h3>
            <Accordion type="single" collapsible className="space-y-4">
              {filteredInventories.map((inventory) => (
                <AccordionItem key={inventory.id} value={`inventory-${inventory.id}`} className="border rounded-lg">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 mr-3">
                          {inventory.type}
                        </Badge>
                        <span className="font-medium text-gray-900">{inventory.name}</span>
                        <span className="text-sm text-gray-500 ml-2">• {inventory.location}</span>
                      </div>
                      <div className="text-sm text-gray-500 mr-4">
                        {inventory.schedules.length} schedule(s)
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="space-y-4">
                      {inventory.schedules.map((schedule) => (
                        <div key={schedule.id} className="border rounded-lg p-4 bg-gray-50">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Schedule Info */}
                            <div className="lg:col-span-2">
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                  <div className="flex items-center text-sm text-gray-600 mb-1">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {schedule.period}
                                  </div>
                                  <div className="font-medium text-gray-900">{schedule.creative}</div>
                                </div>
                                <Button size="sm" variant="outline" className="text-mw-red border-red-300 hover:bg-red-50">
                                  <Eye className="w-3 h-3 mr-1" />
                                  View Details
                                </Button>
                              </div>

                              {/* Schedule Metrics */}
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                <div className="bg-white rounded p-3">
                                  <div className="text-xs text-gray-500 mb-1">Planned Plays</div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {schedule.plannedPlays.toLocaleString()}
                                  </div>
                                </div>
                                <div className="bg-white rounded p-3">
                                  <div className="text-xs text-gray-500 mb-1">Actual Plays</div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {schedule.actualPlays.toLocaleString()}
                                  </div>
                                </div>
                                <div className="bg-white rounded p-3">
                                  <div className="text-xs text-gray-500 mb-1">Planned Impressions</div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {schedule.plannedImpressions.toLocaleString()}
                                  </div>
                                </div>
                                <div className="bg-white rounded p-3">
                                  <div className="text-xs text-gray-500 mb-1">Actual Impressions</div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {schedule.actualImpressions.toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Proof of Play Images */}
                            <div>
                              <div className="text-sm font-medium text-gray-900 mb-3">
                                Proof of Play ({schedule.proofOfPlay.length})
                              </div>
                              {schedule.proofOfPlay.length > 0 ? (
                                <div className="space-y-2">
                                  {schedule.proofOfPlay.slice(0, 2).map((image, index) => (
                                    <div key={index} className="relative group">
                                      <img
                                        src={image}
                                        alt={`Proof of Play ${index + 1}`}
                                        className="w-full h-20 object-cover rounded border cursor-pointer hover:opacity-75"
                                      />
                                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded flex items-center justify-center">
                                        <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                      </div>
                                    </div>
                                  ))}
                                  {schedule.proofOfPlay.length > 2 && (
                                    <Button size="sm" variant="outline" className="w-full text-xs">
                                      View All {schedule.proofOfPlay.length} Images
                                    </Button>
                                  )}
                                </div>
                              ) : (
                                <div className="text-xs text-gray-500 italic bg-white rounded p-3">
                                  No proof of play images available
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Mobile Note */}
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-600">
              There is no available mobile advertiser delivery report log.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}