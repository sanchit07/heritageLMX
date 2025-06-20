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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  Plus, 
  Search,
  Edit,
  ArrowLeft,
  AlertTriangle,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  MapPin,
  Users,
  TrendingUp,
  X,
  CheckCircle,
  XCircle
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
    assignedDate: "Dec 15, 2024",
    cmsStatus: "synced" as "synced" | "failed" | "pending" | null,
    cmsError: null as string | null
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
    assignedDate: "Dec 18, 2024",
    cmsStatus: "failed" as "synced" | "failed" | "pending" | null,
    cmsError: "Authentication failed: Invalid Navori credentials"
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
    assignedDate: "Dec 20, 2024",
    cmsStatus: null as "synced" | "failed" | "pending" | null,
    cmsError: null as string | null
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
    assignedDate: "Dec 22, 2024",
    cmsStatus: "pending" as "synced" | "failed" | "pending" | null,
    cmsError: null as string | null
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
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [selectedConflict, setSelectedConflict] = useState("");
  const [viewMode, setViewMode] = useState<"details" | "calendar">("details");
  const [cmsModalOpen, setCmsModalOpen] = useState(false);
  const [pushProgress, setPushProgress] = useState<{
    isProcessing: boolean;
    progress: number;
    currentStep: string;
    completedItems: number;
    totalItems: number;
    errors: Array<{
      creativeId: string;
      creativeName: string;
      error: string;
      details: string;
    }>;
  }>({
    isProcessing: false,
    progress: 0,
    currentStep: "",
    completedItems: 0,
    totalItems: 0,
    errors: []
  });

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

  const handlePushToCMS = async () => {
    setCmsModalOpen(true);
    setPushProgress({
      isProcessing: true,
      progress: 0,
      currentStep: "Initializing push to Navori CMS...",
      completedItems: 0,
      totalItems: filteredCreatives.length,
      errors: []
    });

    // Simulate pushing each creative to CMS
    for (let i = 0; i < filteredCreatives.length; i++) {
      const creative = filteredCreatives[i];
      
      setPushProgress(prev => ({
        ...prev,
        currentStep: `Pushing ${creative.creativeName} (${creative.creativeId})...`,
        progress: Math.round((i / filteredCreatives.length) * 100)
      }));

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Simulate some failures for demonstration
      const shouldFail = creative.creativeId === "CRS-2024-002" || Math.random() < 0.2;
      
      if (shouldFail) {
        setPushProgress(prev => ({
          ...prev,
          errors: [...prev.errors, {
            creativeId: creative.creativeId,
            creativeName: creative.creativeName,
            error: creative.creativeId === "CRS-2024-002" 
              ? "Authentication failed" 
              : Math.random() < 0.5 
                ? "Network timeout" 
                : "Invalid schedule format",
            details: creative.creativeId === "CRS-2024-002"
              ? "Navori CMS authentication failed. Please check API credentials and permissions."
              : Math.random() < 0.5
                ? "Request timed out after 30 seconds. Please check network connectivity."
                : "Schedule contains invalid time slots. Please verify schedule configuration."
          }]
        }));
      }

      setPushProgress(prev => ({
        ...prev,
        completedItems: i + 1,
        progress: Math.round(((i + 1) / filteredCreatives.length) * 100)
      }));
    }

    setPushProgress(prev => ({
      ...prev,
      isProcessing: false,
      currentStep: prev.errors.length > 0 
        ? `Push completed with ${prev.errors.length} error${prev.errors.length === 1 ? '' : 's'}`
        : "All creatives successfully pushed to Navori CMS",
      progress: 100
    }));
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
    setSelectedConflict(alertType);
    setConflictModalOpen(true);
  };

  const nextAlert = () => {
    setCurrentAlertIndex((prev) => (prev + 1) % alerts.length);
  };

  const prevAlert = () => {
    setCurrentAlertIndex((prev) => (prev - 1 + alerts.length) % alerts.length);
  };

  // Generate detailed conflict data based on selected conflict type
  const getConflictDetails = (conflictType: string) => {
    switch (conflictType) {
      case "Schedule Conflicts Detected":
        return {
          title: "Schedule Conflicts Detected",
          description: "Multiple creatives are scheduled to play during overlapping time periods on the same inventories.",
          conflicts: [
            {
              type: "Overlap",
              creatives: ["Summer Campaign Video", "Brand Awareness Static"],
              inventory: "Times Square Digital - Site A",
              timeSlot: "Dec 20, 2024 • 9:00 AM - 12:00 PM",
              sovConflict: "75% + 45% = 120% (Over allocation)",
              impact: "High",
              resolution: "Adjust time slots or reduce SOV percentages"
            },
            {
              type: "Overlap", 
              creatives: ["Product Launch Animation", "New Year Countdown"],
              inventory: "Downtown Mall Screen",
              timeSlot: "Dec 25, 2024 • 6:00 PM - 9:00 PM",
              sovConflict: "60% + 55% = 115% (Over allocation)",
              impact: "Medium",
              resolution: "Enable roadblock or split time slots"
            }
          ]
        };
      case "Incomplete SOV Allocation":
        return {
          title: "Incomplete SOV Allocation",
          description: "Some creatives are not reaching their planned Share of Voice targets on assigned inventories.",
          conflicts: [
            {
              type: "Under-allocation",
              creative: "Brand Awareness Static",
              inventory: "Metro Station Display",
              planned: "60%",
              current: "30%",
              gap: "30%",
              impact: "High",
              resolution: "Increase SOV or add more time slots"
            },
            {
              type: "Under-allocation",
              creative: "Holiday Special Promo", 
              inventory: "Airport Terminal B",
              planned: "50%",
              current: "25%",
              gap: "25%", 
              impact: "Medium",
              resolution: "Extend campaign duration or increase frequency"
            }
          ]
        };
      case "Campaign SOV Gap":
        return {
          title: "Campaign SOV Gap",
          description: "Overall campaign is not reaching full SOV potential across all inventories.",
          conflicts: [
            {
              type: "Gap Analysis",
              totalPlanned: "200%",
              totalCurrent: "120%",
              gap: "80%",
              affectedInventories: 8,
              impact: "Critical",
              resolution: "Assign additional creatives or increase existing SOV"
            }
          ]
        };
      case "Unassigned Schedules":
        return {
          title: "Unassigned Planned Schedules", 
          description: "Some inventory time slots that were planned during campaign setup do not have assigned creatives.",
          conflicts: [
            {
              type: "Missing Assignment",
              inventory: "Business District LED",
              timeSlot: "Dec 22, 2024 • 2:00 PM - 5:00 PM",
              plannedSOV: "40%",
              status: "Unassigned",
              impact: "High",
              resolution: "Assign existing creative or create new one"
            },
            {
              type: "Missing Assignment",
              inventory: "University Campus Board",
              timeSlot: "Dec 24, 2024 • 10:00 AM - 1:00 PM", 
              plannedSOV: "35%",
              status: "Unassigned",
              impact: "Medium",
              resolution: "Extend existing creative schedule"
            }
          ]
        };
      case "Mismatched Inventory Assignments":
        return {
          title: "Mismatched Inventory Assignments",
          description: "Some creatives are assigned to inventories that don't match their original campaign plan.",
          conflicts: [
            {
              type: "Mismatch",
              creative: "New Year Countdown", 
              assignedTo: "Shopping Center Plaza",
              originalPlan: "Times Square Digital - Site A",
              reason: "Resolution incompatibility",
              impact: "Medium",
              resolution: "Reassign to correct inventory or update plan"
            },
            {
              type: "Mismatch",
              creative: "Holiday Special Promo",
              assignedTo: "Highway Junction Screen", 
              originalPlan: "Downtown Mall Screen",
              reason: "Audience targeting mismatch",
              impact: "Low",
              resolution: "Update targeting criteria or reassign"
            }
          ]
        };
      default:
        return null;
    }
  };

  const conflictDetails = getConflictDetails(selectedConflict);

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
            <Button 
              onClick={handlePushToCMS}
              variant="outline"
              className="flex items-center gap-2 border-red-300 text-[#eb0c0c] bg-[#f7e4e4] hover:bg-red-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
              Push to CMS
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
                    <div className="flex flex-col gap-1">
                      <Badge 
                        variant={getStatusBadgeVariant(creative.status)}
                        className="capitalize font-medium"
                      >
                        {getStatusDisplay(creative.status)}
                      </Badge>
                      {creative.cmsStatus && (
                        creative.cmsStatus === "failed" && creative.cmsError ? (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="inline-block">
                                  <Badge 
                                    variant="destructive"
                                    className="text-xs cursor-help"
                                  >
                                    CMS: Failed
                                  </Badge>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p className="text-sm font-medium mb-1">CMS Push Failed</p>
                                <p className="text-xs">{creative.cmsError}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          <Badge 
                            variant={creative.cmsStatus === "synced" ? "default" : "secondary"}
                            className="text-xs"
                          >
                            CMS: {creative.cmsStatus === "synced" ? "Synced" : "Pending"}
                          </Badge>
                        )
                      )}
                    </div>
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

      {/* Conflict Details Modal */}
      <Dialog open={conflictModalOpen} onOpenChange={setConflictModalOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  {conflictDetails?.title}
                </DialogTitle>
                <p className="text-sm text-gray-600 mt-2">
                  {conflictDetails?.description}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === "details" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("details")}
                    className="text-xs"
                  >
                    Details View
                  </Button>
                  <Button
                    variant={viewMode === "calendar" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("calendar")}
                    className="text-xs"
                  >
                    Calendar View
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConflictModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          {conflictDetails && (
            <div className="mt-6 space-y-6">
              {/* Calendar View */}
              {viewMode === "calendar" && (
                <div className="space-y-4">
                  {/* Calendar Header */}
                  <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border">
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-medium text-gray-700">Schedule - Missing Creatives</div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="text-xs">
                          Back
                        </Button>
                        <span className="text-sm text-gray-600">June 15 - 21, 2025</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Today</span>
                      <span className="text-xs text-gray-500">Day</span>
                      <span className="text-xs text-blue-600 font-medium">Week</span>
                      <span className="text-xs text-gray-500">Month</span>
                    </div>
                  </div>

                  {/* Calendar Grid */}
                  <div className="border rounded-lg overflow-hidden bg-white">
                    {/* Days Header */}
                    <div className="grid grid-cols-8 border-b bg-gray-50">
                      <div className="p-3 text-xs font-medium text-gray-600 border-r">Time</div>
                      <div className="p-3 text-xs font-medium text-center border-r text-gray-600">Sun 15</div>
                      <div className="p-3 text-xs font-medium text-center border-r text-gray-600">Mon 16</div>
                      <div className="p-3 text-xs font-medium text-center border-r text-gray-600">Tue 17</div>
                      <div className="p-3 text-xs font-medium text-center border-r text-gray-600">Wed 18</div>
                      <div className="p-3 text-xs font-medium text-center border-r text-gray-600">Thu 19</div>
                      <div className="p-3 text-xs font-medium text-center border-r text-blue-600 bg-blue-50">Fri 20</div>
                      <div className="p-3 text-xs font-medium text-center text-gray-600">Sat 21</div>
                    </div>

                    {/* Time Slots */}
                    <div className="grid grid-cols-8 border-b">
                      <div className="p-3 text-xs text-gray-500 border-r bg-gray-50">12:00 PM</div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-green-100 border border-green-200 rounded p-1 mb-1 text-xs">
                          <div className="text-green-700 font-medium">Group_481</div>
                          <div className="text-green-600">07:00-08:00</div>
                          <div className="text-green-500">ASSIGNED</div>
                        </div>
                      </div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-gray-100 border border-gray-300 border-dashed rounded p-1 mb-1 text-xs">
                          <div className="text-gray-600 font-medium">Group_481</div>
                          <div className="text-gray-500">07:00-08:00</div>
                          <div className="text-gray-400">MISSING</div>
                        </div>
                      </div>
                      <div className="p-1 border-r min-h-[60px]"></div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-red-100 border border-red-200 rounded p-1 mb-1 text-xs">
                          <div className="text-red-700 font-medium">Group_481</div>
                          <div className="text-red-600">07:00-08:00</div>
                          <div className="text-red-500">CONFLICT</div>
                        </div>
                      </div>
                      <div className="p-1 border-r min-h-[60px]"></div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-green-100 border border-green-200 rounded p-1 mb-1 text-xs">
                          <div className="text-green-700 font-medium">Group_481</div>
                          <div className="text-green-600">07:00-08:00</div>
                          <div className="text-green-500">ASSIGNED</div>
                        </div>
                      </div>
                      <div className="p-1 min-h-[60px]"></div>
                    </div>

                    <div className="grid grid-cols-8 border-b">
                      <div className="p-3 text-xs text-gray-500 border-r bg-gray-50">1:00 PM</div>
                      <div className="p-1 border-r min-h-[60px]"></div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-red-100 border border-red-200 rounded p-1 mb-1 text-xs">
                          <div className="text-red-700 font-medium">Group_481</div>
                          <div className="text-red-600">07:00-08:00</div>
                          <div className="text-red-500">CONFLICT</div>
                        </div>
                      </div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-gray-100 border border-gray-300 border-dashed rounded p-1 mb-1 text-xs">
                          <div className="text-gray-600 font-medium">Group_481</div>
                          <div className="text-gray-500">07:00-08:00</div>
                          <div className="text-gray-400">MISSING</div>
                        </div>
                      </div>
                      <div className="p-1 border-r min-h-[60px]"></div>
                      <div className="p-1 border-r min-h-[60px]">
                        <div className="bg-green-100 border border-green-200 rounded p-1 mb-1 text-xs">
                          <div className="text-green-700 font-medium">Group_481</div>
                          <div className="text-green-600">07:00-08:00</div>
                          <div className="text-green-500">ASSIGNED</div>
                        </div>
                      </div>
                      <div className="p-1 border-r min-h-[60px]"></div>
                      <div className="p-1 min-h-[60px]"></div>
                    </div>
                  </div>

                  {/* Calendar Legend */}
                  <div className="flex items-center gap-6 bg-gray-50 p-4 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-100 border border-green-200 rounded"></div>
                      <span className="text-xs text-gray-600">Assigned Creative</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-100 border border-gray-300 border-dashed rounded"></div>
                      <span className="text-xs text-gray-600">Missing Creative</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-100 border border-red-200 rounded"></div>
                      <span className="text-xs text-gray-600">Schedule Conflict</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Details View */}
              {viewMode === "details" && (
                <div className="space-y-4">
                  {conflictDetails.conflicts.map((conflict: any, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          conflict.impact === "Critical" || conflict.impact === "High" 
                            ? "bg-red-500" 
                            : conflict.impact === "Medium" 
                            ? "bg-amber-500" 
                            : "bg-yellow-500"
                        }`}></div>
                        <span className="font-semibold text-gray-900">
                          {conflict.type}
                        </span>
                        <Badge 
                          variant={
                            conflict.impact === "Critical" || conflict.impact === "High" 
                              ? "destructive" 
                              : conflict.impact === "Medium" 
                              ? "default" 
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {conflict.impact} Impact
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {/* Schedule Conflicts */}
                      {selectedConflict === "Schedule Conflicts Detected" && (
                        <>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Users className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">Conflicting Creatives</span>
                            </div>
                            <div className="space-y-1">
                              {conflict.creatives?.map((creative: string, i: number) => (
                                <div key={i} className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                                  {creative}
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-gray-700">Affected Inventory</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.inventory}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="w-4 h-4 text-purple-600" />
                              <span className="text-sm font-medium text-gray-700">Time Slot</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.timeSlot}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-red-600" />
                              <span className="text-sm font-medium text-gray-700">SOV Conflict</span>
                            </div>
                            <div className="text-sm text-red-700 bg-red-50 px-2 py-1 rounded border border-red-200">
                              {conflict.sovConflict}
                            </div>
                          </div>
                        </>
                      )}

                      {/* SOV Allocation Issues */}
                      {selectedConflict === "Incomplete SOV Allocation" && (
                        <>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Users className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">Creative</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.creative}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-gray-700">Inventory</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.inventory}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">SOV Analysis</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Planned:</span>
                                <span className="font-medium text-gray-900">{conflict.planned}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Current:</span>
                                <span className="font-medium text-gray-900">{conflict.current}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Gap:</span>
                                <span className="font-medium text-red-600">{conflict.gap}</span>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Campaign SOV Gap */}
                      {selectedConflict === "Campaign SOV Gap" && (
                        <>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">SOV Overview</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Total Planned:</span>
                                <span className="font-medium text-gray-900">{conflict.totalPlanned}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Total Current:</span>
                                <span className="font-medium text-gray-900">{conflict.totalCurrent}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Gap:</span>
                                <span className="font-medium text-red-600">{conflict.gap}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-gray-700">Affected Inventories</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.affectedInventories} inventories
                            </div>
                          </div>
                        </>
                      )}

                      {/* Unassigned Schedules */}
                      {selectedConflict === "Unassigned Schedules" && (
                        <>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-gray-700">Inventory</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.inventory}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="w-4 h-4 text-purple-600" />
                              <span className="text-sm font-medium text-gray-700">Time Slot</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.timeSlot}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">Planned SOV</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.plannedSOV}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                              <span className="text-sm font-medium text-gray-700">Status</span>
                            </div>
                            <div className="text-sm text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                              {conflict.status}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Mismatched Inventory Assignments */}
                      {selectedConflict === "Mismatched Inventory Assignments" && (
                        <>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Users className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-700">Creative</span>
                            </div>
                            <div className="text-sm text-gray-900 bg-white px-2 py-1 rounded border">
                              {conflict.creative}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <XCircle className="w-4 h-4 text-red-600" />
                              <span className="text-sm font-medium text-gray-700">Currently Assigned To</span>
                            </div>
                            <div className="text-sm text-red-700 bg-red-50 px-2 py-1 rounded border border-red-200">
                              {conflict.assignedTo}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-gray-700">Original Plan</span>
                            </div>
                            <div className="text-sm text-green-700 bg-green-50 px-2 py-1 rounded border border-green-200">
                              {conflict.originalPlan}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                              <span className="text-sm font-medium text-gray-700">Reason</span>
                            </div>
                            <div className="text-sm text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                              {conflict.reason}
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Resolution Section */}
                    <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">Recommended Resolution</span>
                      </div>
                      <p className="text-sm text-blue-700">{conflict.resolution}</p>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() => setConflictModalOpen(false)}
            >
              Close
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => {
                setConflictModalOpen(false);
                // Navigate to resolve conflicts (could open assign creative or edit creative pages)
              }}
            >
              Resolve Conflicts
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* CMS Push Progress Modal */}
      <Dialog open={cmsModalOpen} onOpenChange={setCmsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
              Push to Navori CMS
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Progress</span>
                <span className="font-medium">{pushProgress.completedItems}/{pushProgress.totalItems} creatives</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${pushProgress.progress}%` }}
                ></div>
              </div>
              <div className="text-sm text-gray-600">{pushProgress.progress}% complete</div>
            </div>

            {/* Current Step */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center gap-2">
                {pushProgress.isProcessing ? (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                <span className="text-sm font-medium text-blue-800">{pushProgress.currentStep}</span>
              </div>
            </div>

            {/* Errors */}
            {pushProgress.errors.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span className="font-medium text-red-800">Errors ({pushProgress.errors.length})</span>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {pushProgress.errors.map((error, index) => (
                    <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-red-800 text-sm">
                            {error.creativeName} ({error.creativeId})
                          </div>
                          <div className="text-red-600 text-sm mt-1">
                            {error.error}
                          </div>
                          <div className="text-red-500 text-xs mt-2 bg-red-100 p-2 rounded border">
                            {error.details}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              {!pushProgress.isProcessing && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setCmsModalOpen(false)}
                  >
                    Close
                  </Button>
                  {pushProgress.errors.length > 0 && (
                    <Button
                      onClick={handlePushToCMS}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Retry Failed Items
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}