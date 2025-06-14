import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Search, Bell, User, Eye, Download, Calendar, MapPin, TrendingUp, Target, DollarSign, Percent, Image, Palette } from "lucide-react";
import { useLocation } from "wouter";
import type { Campaign } from "@shared/schema";

export default function DeliverySummaryPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("inventories");
  const [reportView, setReportView] = useState("inventories");

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  // Enhanced delivery data with SOV metrics and creative-based reporting
  const deliveryData = {
    campaign: {
      name: "Landmark Demo",
      totalAdPlays: { planned: 72360, actual: 0 },
      totalImpressions: { planned: 5063180, actual: 0 },
      totalSOV: { planned: 12.5, actual: 0 },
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
        plannedSOV: 10.0,
        actualSOV: 0,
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
            plannedSOV: 10.0,
            actualSOV: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=Summer+Sale+A+PoP1",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=Summer+Sale+A+PoP2"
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
            plannedSOV: 15.0,
            actualSOV: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=Summer+Sale+B+PoP1"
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
        plannedSOV: 12.0,
        actualSOV: 0,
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
            plannedSOV: 12.0,
            actualSOV: 0,
            proofOfPlay: [
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=Brand+Awareness+PoP1",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=Brand+Awareness+PoP2",
              "https://via.placeholder.com/300x200/ff0066/ffffff?text=Brand+Awareness+PoP3"
            ]
          }
        ]
      }
    ],
    creatives: [
      {
        id: 1,
        name: "Summer Sale Creative A",
        totalPlannedPlays: 2400,
        totalActualPlays: 0,
        totalPlannedImpressions: 265000,
        totalActualImpressions: 0,
        totalPlannedSOV: 10.0,
        totalActualSOV: 0,
        inventories: ["TEST - Times Square, KL"],
        proofOfPlay: [
          "https://via.placeholder.com/300x200/ff0066/ffffff?text=Summer+Sale+A+PoP1",
          "https://via.placeholder.com/300x200/ff0066/ffffff?text=Summer+Sale+A+PoP2"
        ]
      },
      {
        id: 2,
        name: "Summer Sale Creative B",
        totalPlannedPlays: 3600,
        totalActualPlays: 0,
        totalPlannedImpressions: 397000,
        totalActualImpressions: 0,
        totalPlannedSOV: 15.0,
        totalActualSOV: 0,
        inventories: ["TEST - Times Square, KL"],
        proofOfPlay: [
          "https://via.placeholder.com/300x200/ff0066/ffffff?text=Summer+Sale+B+PoP1"
        ]
      },
      {
        id: 3,
        name: "Brand Awareness Campaign",
        totalPlannedPlays: 18200,
        totalActualPlays: 0,
        totalPlannedImpressions: 998100,
        totalActualImpressions: 0,
        totalPlannedSOV: 12.0,
        totalActualSOV: 0,
        inventories: ["TEST - Jalan Kuching"],
        proofOfPlay: [
          "https://via.placeholder.com/300x200/ff0066/ffffff?text=Brand+Awareness+PoP1",
          "https://via.placeholder.com/300x200/ff0066/ffffff?text=Brand+Awareness+PoP2",
          "https://via.placeholder.com/300x200/ff0066/ffffff?text=Brand+Awareness+PoP3"
        ]
      }
    ]
  };

  const filteredData = reportView === "inventories" ? 
    deliveryData.inventories.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase())) :
    reportView === "creatives" ?
    deliveryData.creatives.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase())) :
    deliveryData.inventories.flatMap(inv => 
      inv.schedules.filter(schedule => 
        schedule.creative.toLowerCase().includes(searchTerm.toLowerCase()) ||
        schedule.period.toLowerCase().includes(searchTerm.toLowerCase())
      ).map(schedule => ({...schedule, inventoryName: inv.name, location: inv.location}))
    );

  const renderInventoryView = () => (
    <div className="space-y-6">
      {/* Inventory Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inventory Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Ad Plays</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual Ad Plays</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned SOV %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivered SOV %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Impressions</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual Impressions</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((inventory) => (
                <tr key={inventory.id}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 mr-2">{inventory.type}</Badge>
                      <div className="text-sm font-medium text-gray-900">{inventory.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-3 h-3 mr-1" />
                      {inventory.location}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.plannedAdPlays.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.actualAdPlays.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-mw-red font-medium">
                      <Percent className="w-3 h-3 mr-1" />
                      {inventory.plannedSOV}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Percent className="w-3 h-3 mr-1" />
                      {inventory.actualSOV}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.plannedImpressions.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.actualImpressions.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <Button size="sm" variant="outline" className="text-blue-600 border-blue-300 hover:bg-blue-50">Daily Summary</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Accordion View */}
      <Accordion type="single" collapsible className="space-y-4">
        {filteredData.map((inventory) => (
          <AccordionItem key={inventory.id} value={`inventory-${inventory.id}`} className="border rounded-lg">
            <AccordionTrigger className="px-4 py-3 hover:no-underline">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 mr-3">{inventory.type}</Badge>
                  <span className="font-medium text-gray-900">{inventory.name}</span>
                  <span className="text-sm text-gray-500 ml-2">• {inventory.location}</span>
                </div>
                <div className="text-sm text-gray-500 mr-4">{inventory.schedules.length} schedule(s)</div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-4">
                {inventory.schedules.map((schedule) => (
                  <div key={schedule.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                          <div className="bg-white rounded p-3">
                            <div className="text-xs text-gray-500 mb-1">Planned Plays</div>
                            <div className="text-sm font-semibold text-gray-900">{schedule.plannedPlays.toLocaleString()}</div>
                          </div>
                          <div className="bg-white rounded p-3">
                            <div className="text-xs text-gray-500 mb-1">Actual Plays</div>
                            <div className="text-sm font-semibold text-gray-900">{schedule.actualPlays.toLocaleString()}</div>
                          </div>
                          <div className="bg-white rounded p-3">
                            <div className="text-xs text-gray-500 mb-1">Planned SOV</div>
                            <div className="text-sm font-semibold text-mw-red">{schedule.plannedSOV}%</div>
                          </div>
                          <div className="bg-white rounded p-3">
                            <div className="text-xs text-gray-500 mb-1">Delivered SOV</div>
                            <div className="text-sm font-semibold text-gray-600">{schedule.actualSOV}%</div>
                          </div>
                          <div className="bg-white rounded p-3">
                            <div className="text-xs text-gray-500 mb-1">Impressions</div>
                            <div className="text-sm font-semibold text-gray-900">{schedule.plannedImpressions.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900 mb-3">Proof of Play ({schedule.proofOfPlay.length})</div>
                        {schedule.proofOfPlay.length > 0 ? (
                          <div className="space-y-2">
                            {schedule.proofOfPlay.slice(0, 2).map((image, index) => (
                              <div key={index} className="relative group">
                                <img src={image} alt={`Proof of Play ${index + 1}`} className="w-full h-20 object-cover rounded border cursor-pointer hover:opacity-75" />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded flex items-center justify-center">
                                  <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                </div>
                              </div>
                            ))}
                            {schedule.proofOfPlay.length > 2 && (
                              <Button size="sm" variant="outline" className="w-full text-xs">View All {schedule.proofOfPlay.length} Images</Button>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500 italic bg-white rounded p-3">No proof of play images available</div>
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
  );

  const renderCreativeView = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creative Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inventories</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Ad Plays</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual Ad Plays</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned SOV %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivered SOV %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PoP Images</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((creative) => (
                <tr key={creative.id}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Palette className="w-4 h-4 text-mw-red mr-2" />
                      <div className="text-sm font-medium text-gray-900">{creative.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">{creative.inventories.length} inventory(s)</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{creative.totalPlannedPlays.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{creative.totalActualPlays.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-mw-red font-medium">
                      <Percent className="w-3 h-3 mr-1" />
                      {creative.totalPlannedSOV}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Percent className="w-3 h-3 mr-1" />
                      {creative.totalActualSOV}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Image className="w-3 h-3 mr-1" />
                      {creative.proofOfPlay.length} images
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <Button size="sm" variant="outline" className="text-blue-600 border-blue-300 hover:bg-blue-50">View Details</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderScheduleView = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule Period</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creative</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inventory</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Ad Plays</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual Ad Plays</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned SOV %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivered SOV %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PoP Images</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((schedule, index) => (
                <tr key={`${schedule.id}-${index}`}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="w-3 h-3 mr-1" />
                      {schedule.period}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{schedule.creative}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">{schedule.inventoryName}</div>
                    <div className="text-xs text-gray-500">{schedule.location}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.plannedPlays.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.actualPlays.toLocaleString()}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-mw-red font-medium">
                      <Percent className="w-3 h-3 mr-1" />
                      {schedule.plannedSOV}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Percent className="w-3 h-3 mr-1" />
                      {schedule.actualSOV}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex -space-x-1">
                      {schedule.proofOfPlay.slice(0, 3).map((image, imgIndex) => (
                        <img key={imgIndex} src={image} alt={`PoP ${imgIndex + 1}`} className="w-8 h-8 rounded border object-cover" />
                      ))}
                      {schedule.proofOfPlay.length > 3 && (
                        <div className="w-8 h-8 rounded border bg-gray-100 flex items-center justify-center text-xs text-gray-600">
                          +{schedule.proofOfPlay.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/campaigns/1/review")} className="text-gray-600 hover:text-gray-800">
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
          <button onClick={() => setActiveTab("inventories")} className={`px-6 py-2 rounded-lg font-medium ${activeTab === "inventories" ? "bg-mw-red text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Inventories
          </button>
          <button onClick={() => setActiveTab("networks")} className={`px-6 py-2 rounded-lg font-medium ml-2 ${activeTab === "networks" ? "bg-mw-red text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Networks
          </button>
          <button onClick={() => setActiveTab("transit")} className={`px-6 py-2 rounded-lg font-medium ml-2 ${activeTab === "transit" ? "bg-mw-red text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Transit
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="bg-white px-6 py-6">
        <div className="grid grid-cols-4 gap-6">
          <Card className="border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Ad Play</h3>
                <Target className="w-4 h-4 text-mw-red" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Planned</div>
                  <div className="text-xl font-bold text-mw-red">{deliveryData.campaign.totalAdPlays.planned.toLocaleString()}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Actual</div>
                  <div className="text-xl font-bold text-gray-600">{deliveryData.campaign.totalAdPlays.actual.toLocaleString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">SOV Performance</h3>
                <Percent className="w-4 h-4 text-mw-red" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Planned SOV</div>
                  <div className="text-xl font-bold text-mw-red">{deliveryData.campaign.totalSOV.planned}%</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Delivered SOV</div>
                  <div className="text-xl font-bold text-gray-600">{deliveryData.campaign.totalSOV.actual}%</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">OOH Impressions</h3>
                <TrendingUp className="w-4 h-4 text-mw-red" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Planned</div>
                  <div className="text-xl font-bold text-mw-red">{(deliveryData.campaign.totalImpressions.planned / 1000000).toFixed(1)}M</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Actual</div>
                  <div className="text-xl font-bold text-gray-600">{deliveryData.campaign.totalImpressions.actual.toLocaleString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>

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
                  <div className="text-xl font-bold text-gray-600">MYR {deliveryData.campaign.totalSpend.actual.toLocaleString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search and Report View Controls */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input type="text" placeholder="Search inventories" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
          <Select value={reportView} onValueChange={setReportView}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select view" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inventories">By Inventories</SelectItem>
              <SelectItem value="schedules">By Schedules</SelectItem>
              <SelectItem value="creatives">By Creatives</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-white px-6 py-6 overflow-auto">
        {reportView === "inventories" && renderInventoryView()}
        {reportView === "creatives" && renderCreativeView()}
        {reportView === "schedules" && renderScheduleView()}

        {/* Mobile Note */}
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <p className="text-sm text-gray-600">There is no available mobile advertiser delivery report log.</p>
        </div>
      </div>
    </div>
  );
}