import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Plus, 
  Search,
  Edit,
  ArrowLeft,
  AlertTriangle,
  Eye,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

// Assigned creatives data structure
const mockAssignedCreatives = [
  {
    creativeName: "Summer Campaign Video",
    creativeId: "CRV-2024-001",
    resolution: "1920x1080",
    status: "approved" as const,
    duration: "30s",
    sovPercentage: "45%",
    adPlays: "2,340",
    inventories: 8,
    assignedBy: "Sarah Johnson",
    assignedDate: "Dec 15, 2024"
  },
  {
    creativeName: "Brand Awareness Static",
    creativeId: "CRS-2024-002", 
    resolution: "1080x1920",
    status: "pending" as const,
    duration: "15s",
    sovPercentage: "30%",
    adPlays: "1,890",
    inventories: 5,
    assignedBy: "Mike Chen",
    assignedDate: "Dec 18, 2024"
  },
  {
    creativeName: "Product Launch Animation",
    creativeId: "CRA-2024-003",
    resolution: "1920x1080",
    status: "rejected" as const,
    duration: "45s", 
    sovPercentage: "25%",
    adPlays: "0",
    inventories: 3,
    assignedBy: "Alex Rodriguez",
    assignedDate: "Dec 20, 2024"
  },
  {
    creativeName: "Holiday Special Promo",
    creativeId: "CRH-2024-004",
    resolution: "1080x1920",
    status: "approved" as const,
    duration: "20s",
    sovPercentage: "60%",
    adPlays: "3,150",
    inventories: 12,
    assignedBy: "Emily Davis",
    assignedDate: "Dec 22, 2024"
  },
  {
    creativeName: "New Year Countdown",
    creativeId: "CRN-2024-005",
    resolution: "1920x1080",
    status: "pending" as const,
    duration: "60s",
    sovPercentage: "40%",
    adPlays: "890",
    inventories: 6,
    assignedBy: "David Kim",
    assignedDate: "Dec 28, 2024"
  }
];

export default function CreativesPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentAlertIndex, setCurrentAlertIndex] = useState(0);

  const filteredCreatives = mockAssignedCreatives.filter(creative =>
    creative.creativeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creative.creativeId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditCreative = (creativeId: string) => {
    setLocation(`/campaigns/edit-creative/${params.id}/${creativeId}`);
  };

  const handleAssignCreative = () => {
    setLocation(`/campaigns/assign-creative/${params.id}`);
  };

  const getStatusBadgeVariant = (status: string) => {
    if (status === "approved") return "default";
    if (status === "pending") return "secondary";
    if (status === "rejected") return "destructive";
    return "secondary";
  };

  const getStatusDisplay = (status: string) => {
    if (status === "approved") return "Approved";
    if (status === "pending") return "Pending";
    if (status === "rejected") return "Rejected";
    return status;
  };

  // Mock alerts for creative assignment issues
  const getCreativeAlerts = () => {
    const alerts = [];
    
    // Check for schedule conflicts
    const conflictingCreatives = mockAssignedCreatives.filter(c => 
      c.creativeName === "Summer Campaign Video" || c.creativeName === "Holiday Special Promo"
    );
    if (conflictingCreatives.length > 1) {
      alerts.push({
        type: "warning",
        title: "Schedule Conflicts Detected",
        message: `${conflictingCreatives.length} creatives have overlapping schedules on 3 inventories during peak hours (6-9 PM).`,
        count: 3
      });
    }

    // Check for incomplete SOV allocation
    const incompleteSovCreatives = mockAssignedCreatives.filter(c => 
      parseInt(c.sovPercentage.replace('%', '')) < 50
    );
    if (incompleteSovCreatives.length > 0) {
      alerts.push({
        type: "error",
        title: "Incomplete SOV Allocation",
        message: `${incompleteSovCreatives.length} creatives are not filling the planned SOV on their assigned inventories.`,
        count: incompleteSovCreatives.length
      });
    }

    // Check for campaign-level SOV gaps
    const totalSov = mockAssignedCreatives.reduce((sum, c) => 
      sum + parseInt(c.sovPercentage.replace('%', '')), 0
    );
    if (totalSov < 200) { // Assuming 200% target across all creatives
      alerts.push({
        type: "warning",
        title: "Campaign SOV Gap",
        message: "Overall campaign SOV allocation is at 60% - missing 40% allocation across 8 inventories.",
        count: 8
      });
    }

    // Check for unassigned planned schedules
    const plannedSchedules = 15; // Mock planned schedules
    const assignedSchedules = mockAssignedCreatives.length * 2; // Mock assigned schedules
    if (plannedSchedules > assignedSchedules) {
      alerts.push({
        type: "error",
        title: "Unassigned Schedules",
        message: `${plannedSchedules - assignedSchedules} planned schedules on inventories do not have assigned creatives.`,
        count: plannedSchedules - assignedSchedules
      });
    }

    // Check for mismatched inventory assignments
    const mismatchedAssignments = mockAssignedCreatives.filter(c => 
      c.creativeName === "New Year Countdown"
    );
    if (mismatchedAssignments.length > 0) {
      alerts.push({
        type: "warning",
        title: "Mismatched Inventory Assignments",
        message: "2 creatives are assigned to schedules that were not originally planned for those inventories.",
        count: 2
      });
    }

    return alerts;
  };

  const alerts = getCreativeAlerts();

  const handleViewDetails = (alertType: string) => {
    console.log("View details for:", alertType);
    // Navigate to detailed view (to be implemented)
  };

  const nextAlert = () => {
    setCurrentAlertIndex((prev) => (prev + 1) % alerts.length);
  };

  const prevAlert = () => {
    setCurrentAlertIndex((prev) => (prev - 1 + alerts.length) % alerts.length);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Alloy Display 360</h1>
            </div>
          </div>
        </div>

        

        {/* Search and Buttons */}
        <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input 
              placeholder="Search Creatives" 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/campaigns")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button 
              onClick={handleAssignCreative}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Assign Creative
            </Button>
          </div>
        </div>

        {/* Creative Assignment Alerts - Carousel */}
        {alerts.length > 0 && (
          <div className="px-6 py-4 bg-white border-b border-gray-200">
            <div className="relative">
              {/* Alert Content */}
              <div
                className={`flex items-start justify-between p-4 rounded-lg border ${
                  alerts[currentAlertIndex].type === "error"
                    ? "bg-red-50 border-red-200 text-red-800"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                    alerts[currentAlertIndex].type === "error" ? "text-red-500" : "text-amber-500"
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-sm">{alerts[currentAlertIndex].title}</h4>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${
                          alerts[currentAlertIndex].type === "error"
                            ? "bg-red-100 text-red-700 border-red-200"
                            : "bg-amber-100 text-amber-700 border-amber-200"
                        }`}
                      >
                        {alerts[currentAlertIndex].count} {alerts[currentAlertIndex].count === 1 ? 'issue' : 'issues'}
                      </Badge>
                    </div>
                    <p className="text-sm leading-relaxed">{alerts[currentAlertIndex].message}</p>
                  </div>
                </div>

                {/* Navigation and View Details */}
                <div className="flex items-center gap-3 ml-4">
                  {/* Carousel Navigation */}
                  {alerts.length > 1 && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={prevAlert}
                        className={`w-8 h-8 p-0 ${
                          alerts[currentAlertIndex].type === "error"
                            ? "hover:bg-red-100 text-red-600"
                            : "hover:bg-amber-100 text-amber-600"
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      
                      {/* Alert Indicators */}
                      <div className="flex items-center gap-1">
                        {alerts.map((_, index) => (
                          <div
                            key={index}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              index === currentAlertIndex
                                ? alerts[currentAlertIndex].type === "error"
                                  ? "bg-red-500"
                                  : "bg-amber-500"
                                : "bg-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={nextAlert}
                        className={`w-8 h-8 p-0 ${
                          alerts[currentAlertIndex].type === "error"
                            ? "hover:bg-red-100 text-red-600"
                            : "hover:bg-amber-100 text-amber-600"
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {/* Alert Counter */}
                  {alerts.length > 1 && (
                    <span className="text-xs font-medium px-2">
                      {currentAlertIndex + 1} of {alerts.length}
                    </span>
                  )}

                  {/* View Details Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDetails(alerts[currentAlertIndex].title)}
                    className={`flex items-center gap-2 ${
                      alerts[currentAlertIndex].type === "error"
                        ? "border-red-300 text-red-700 hover:bg-red-100"
                        : "border-amber-300 text-amber-700 hover:bg-amber-100"
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Creatives Table */}
        <div className="flex-1 overflow-auto bg-white px-6">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-800 py-4 pl-0">CREATIVE</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4">RESOLUTION</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4">STATUS</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4">DURATION</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4">SOV%</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4">INVENTORIES</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4">ASSIGNED BY</TableHead>
                <TableHead className="font-semibold text-gray-800 py-4 pr-0"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCreatives.map((creative) => (
                <TableRow key={creative.creativeId} className="hover:bg-gray-50 border-b border-gray-100">
                  <TableCell className="py-4 pl-0">
                    <div className="flex flex-col">
                      <div className="font-semibold text-gray-900 text-base mb-1">
                        {creative.creativeName}
                      </div>
                      <div className="text-sm text-gray-500 font-mono">
                        {creative.creativeId}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="font-mono text-sm text-gray-700 bg-gray-100 px-2 py-1 rounded inline-block">
                      {creative.resolution}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge 
                      variant={getStatusBadgeVariant(creative.status)}
                      className="capitalize font-medium"
                    >
                      {getStatusDisplay(creative.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="font-medium text-gray-900">
                      {creative.duration}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex flex-col">
                      <div className="font-semibold text-blue-600 text-base">
                        {creative.sovPercentage}
                      </div>
                      <div className="text-sm text-gray-500">
                        {creative.adPlays} plays
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full font-semibold">
                      {creative.inventories}
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex flex-col">
                      <div className="font-medium text-gray-900 text-sm">
                        {creative.assignedBy}
                      </div>
                      <div className="text-xs text-gray-500">
                        {creative.assignedDate}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 pr-0">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditCreative(creative.creativeId)}
                      className="flex items-center gap-2 hover:bg-blue-50 hover:border-blue-300"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredCreatives.length === 0 && (
            <div className="p-16 text-center bg-gray-50 rounded-lg mx-6 my-8">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No creatives assigned yet</h3>
              <p className="text-gray-500 mb-6">Start by assigning your first creative to this campaign</p>
              <Button 
                onClick={handleAssignCreative}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3"
              >
                <Plus className="w-4 h-4" />
                Assign Your First Creative
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}