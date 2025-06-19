import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

import { ArrowLeft, Search, Bell, User, Eye, Download, Calendar, MapPin, TrendingUp, Target, DollarSign, Percent, Image, Palette, MoreHorizontal, Camera, FileText, RefreshCw, CheckCircle, XCircle, Satellite } from "lucide-react";
import { useLocation } from "wouter";
import type { Campaign } from "@shared/schema";

// CMS Log Interface
interface CMSLog {
  matched: boolean;
  source: "xen" | "vistar" | "hivestack";
  matchedAt: string; // ISO timestamp
  confidence: number; // 0–100
}

export default function DeliverySummaryPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("inventories");
  const [reportView, setReportView] = useState("inventories");
  const [cmsFilter, setCmsFilter] = useState("all");
  const [cmsLogs, setCmsLogs] = useState<Map<number, CMSLog>>(new Map());

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  // Mock CMS Log Generator Function
  const generateMockCMSLog = (scheduleId: number, schedulePeriod: string): CMSLog => {
    const isMatched = Math.random() > 0.3; // 70% chance of matched: true
    const sources = ["xen", "vistar", "hivestack"] as const;
    const randomSource = sources[Math.floor(Math.random() * sources.length)];
    
    // Generate random date within schedule period
    const [startDate] = schedulePeriod.split(" - ");
    const baseDate = new Date(startDate + ", 2025");
    const randomDays = Math.floor(Math.random() * 7);
    const matchedDate = new Date(baseDate.getTime() + randomDays * 24 * 60 * 60 * 1000);
    
    return {
      matched: isMatched,
      source: randomSource,
      matchedAt: matchedDate.toISOString(),
      confidence: isMatched ? Math.floor(Math.random() * 15) + 85 : 0 // 85-99% confidence if matched
    };
  };

  // CMS Sync Handler
  const handleSyncCMSLogs = () => {
    const newCmsLogs = new Map<number, CMSLog>();
    
    // Generate CMS logs for all schedules
    deliveryData.inventories.forEach(inventory => {
      inventory.schedules.forEach(schedule => {
        const cmsLog = generateMockCMSLog(schedule.id, schedule.period);
        newCmsLogs.set(schedule.id, cmsLog);
      });
    });
    
    setCmsLogs(newCmsLogs);
  };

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
      inv.schedules.filter(schedule => {
        const matchesSearch = schedule.creative.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            schedule.period.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Apply CMS filter
        if (cmsFilter === "all") return matchesSearch;
        
        const cmsLog = cmsLogs.get(schedule.id);
        if (cmsFilter === "verified" && cmsLog?.matched) return matchesSearch;
        if (cmsFilter === "no-match" && (!cmsLog || !cmsLog.matched)) return matchesSearch;
        
        return false;
      }).map(schedule => ({...schedule, inventoryName: inv.name, location: inv.location}))
    );

  const renderInventoryView = () => (
    <div className="bg-white rounded-lg border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inventory Name</th>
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
                    <div>
                      <div className="text-sm font-medium text-gray-900">{inventory.name}</div>
                      <div className="flex items-center text-xs text-gray-500">
                        <MapPin className="w-3 h-3 mr-1" />
                        {inventory.location}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.plannedAdPlays?.toLocaleString() || '0'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.actualAdPlays?.toLocaleString() || '0'}</td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm text-mw-red font-medium">
                    {inventory.plannedSOV || 0}%
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">
                    {inventory.actualSOV || 0}%
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.plannedImpressions?.toLocaleString() || '0'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{inventory.actualImpressions?.toLocaleString() || '0'}</td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Image className="w-4 h-4 mr-2" />
                        PoP
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLocation("/campaigns/proof-of-play/1")}>
                        <Camera className="w-4 h-4 mr-2" />
                        Proof of Play
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileText className="w-4 h-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
              {filteredData.map((creative) => (
                <tr key={creative.id}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Palette className="w-4 h-4 text-mw-red mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{creative.name}</div>
                        <div className="text-xs text-gray-500">{creative.inventories?.length || 0} inventory(s)</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{creative.totalPlannedPlays?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{creative.totalActualPlays?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-mw-red font-medium">
                      {creative.totalPlannedSOV || 0}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">
                      {creative.totalActualSOV || 0}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{creative.totalPlannedImpressions?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{creative.totalActualImpressions?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Image className="w-4 h-4 mr-2" />
                          PoP
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLocation("/campaigns/proof-of-play/1")}>
                          <Camera className="w-4 h-4 mr-2" />
                          Proof of Play
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <FileText className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
              {filteredData.map((schedule, index) => (
                <tr key={`${schedule.id}-${index}`}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-mw-red mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{schedule.period}</div>
                        <div className="text-xs text-gray-500">{schedule.creative} • {schedule.inventoryName}</div>
                        <div className="text-xs text-gray-500">{schedule.location}</div>
                        
                        {/* CMS Status Display */}
                        {(() => {
                          const cmsLog = cmsLogs.get(schedule.id);
                          if (cmsLog) {
                            if (cmsLog.matched) {
                              const matchedDate = new Date(cmsLog.matchedAt);
                              return (
                                <div className="flex items-center mt-1 text-xs text-gray-500">
                                  <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                                  <span>CMS Verified • {cmsLog.source.charAt(0).toUpperCase() + cmsLog.source.slice(1)} • {matchedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • Confidence: {cmsLog.confidence}%</span>
                                </div>
                              );
                            } else {
                              return (
                                <div className="flex items-center mt-1 text-xs text-gray-500">
                                  <XCircle className="w-3 h-3 text-red-500 mr-1" />
                                  <span>No CMS Match • {cmsLog.source.charAt(0).toUpperCase() + cmsLog.source.slice(1)}</span>
                                </div>
                              );
                            }
                          }
                          return null;
                        })()}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.plannedPlays?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.actualPlays?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-mw-red font-medium">
                      {schedule.plannedSOV || 0}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">
                      {schedule.actualSOV || 0}%
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.plannedImpressions?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{schedule.actualImpressions?.toLocaleString() || '0'}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Image className="w-4 h-4 mr-2" />
                          PoP
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLocation("/campaigns/proof-of-play/1")}>
                          <Camera className="w-4 h-4 mr-2" />
                          Proof of Play
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <FileText className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
        
        {/* Tab Navigation with Back Button */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex">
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
          <Button variant="ghost" size="sm" onClick={() => setLocation("/campaigns/review/1")} className="text-gray-600 hover:text-gray-800">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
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
          <div className="flex items-center gap-2">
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
            {/* CMS Filter - only show in schedules view */}
            {reportView === "schedules" && (
              <Select value={cmsFilter} onValueChange={setCmsFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="CMS Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="verified">Verified Only</SelectItem>
                  <SelectItem value="no-match">No Match</SelectItem>
                </SelectContent>
              </Select>
            )}
            
            {/* Sync CMS Logs Button - only show in schedules view */}
            {reportView === "schedules" && (
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 text-blue-600 border-blue-600"
                onClick={handleSyncCMSLogs}
              >
                <RefreshCw className="w-4 h-4" />
                Sync CMS Logs
              </Button>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Download className="w-4 h-4 mr-2" />
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="w-4 h-4 mr-2" />
                  Export as Excel
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="w-4 h-4 mr-2" />
                  Export as PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-white px-6 py-6 overflow-auto">
        {reportView === "inventories" && renderInventoryView()}
        {reportView === "creatives" && renderCreativeView()}
        {reportView === "schedules" && renderScheduleView()}

        
      </div>
    </div>
  );
}