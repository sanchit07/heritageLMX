import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ArrowLeft, Search, Filter, Download, Camera, Calendar, Clock, MapPin, Eye, CheckCircle, XCircle, Trash2, Edit, MoreHorizontal, Upload, RefreshCw, AlertTriangle, Image as ImageIcon, Info } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface ProofOfPlayData {
  id: number;
  campaignId: number;
  inventoryId: number;
  inventoryName: string;
  creativeId: string;
  creativeName: string;
  scheduleId: string;
  schedulePeriod: string;
  imageUrl: string;
  capturedAt: string;
  status: "pending" | "approved" | "rejected";
  location: string;
  approvedBy?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  notes?: string;
  isAutoMapped?: boolean;
  lastModified?: string;
  approvedAt?: string;
  rejectedAt?: string;
}

export default function ProofOfPlayManagement() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const campaignId = params.id;
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [inventoryFilter, setInventoryFilter] = useState("all");
  const [creativeFilter, setCreativeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedImages, setSelectedImages] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showImageDetails, setShowImageDetails] = useState<ProofOfPlayData | null>(null);
  const [showRemappingDialog, setShowRemappingDialog] = useState<ProofOfPlayData | null>(null);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [showWebcamPreview, setShowWebcamPreview] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showBulkConfirm, setShowBulkConfirm] = useState<{ action: string; count: number } | null>(null);

  // Real API integration for proof of play data
  const { data: proofOfPlayData = [], isLoading } = useQuery<ProofOfPlayData[]>({
    queryKey: ["proof-of-play", campaignId],
    queryFn: () => fetch(`/api/proof-of-play?campaignId=${campaignId}`).then(res => res.json()),
    enabled: !!campaignId,
    placeholderData: [
      {
        id: 1,
        campaignId: parseInt(campaignId || "1"),
        inventoryId: 1,
        inventoryName: "Plus Street Tower",
        creativeId: "CR001",
        creativeName: "Summer Campaign Creative",
        scheduleId: "SCH001", 
        schedulePeriod: "Jun 15 - Jun 30, 2025",
        imageUrl: "/api/placeholder/400/300",
        capturedAt: "2025-06-15T08:30:00Z",
        status: "pending" as const,
        location: "Downtown Plaza, Kuala Lumpur",
        notes: "",
        isAutoMapped: true,
        lastModified: "2025-06-15T08:30:00Z"
      },
      {
        id: 2,
        campaignId: parseInt(campaignId || "1"),
        inventoryId: 2,
        inventoryName: "Digital Billboard Alpha",
        creativeId: "CR001",
        creativeName: "Summer Campaign Creative",
        scheduleId: "SCH002",
        schedulePeriod: "Jun 15 - Jun 30, 2025", 
        imageUrl: "/api/placeholder/400/300",
        capturedAt: "2025-06-15T09:15:00Z",
        status: "approved" as const,
        location: "Shopping Center, Petaling Jaya",
        approvedBy: "John Manager",
        notes: "Clear visibility, good quality display",
        isAutoMapped: false,
        lastModified: "2025-06-15T10:00:00Z"
      },
      {
        id: 3,
        campaignId: parseInt(campaignId || "1"),
        inventoryId: 3,
        inventoryName: "Highway Billboard Beta",
        creativeId: "CR002",
        creativeName: "Brand Awareness Campaign",
        scheduleId: "SCH003",
        schedulePeriod: "Jun 15 - Jun 30, 2025",
        imageUrl: "/api/placeholder/400/300", 
        capturedAt: "2025-06-15T10:45:00Z",
        status: "rejected" as const,
        location: "NKVE Highway, Selangor",
        rejectedBy: "Sarah Quality",
        rejectionReason: "Creative not displaying correctly",
        notes: "Technical issue with display",
        isAutoMapped: true,
        lastModified: "2025-06-15T11:30:00Z"
      }
    ]
  });

  // Enhanced filter and search logic with date/time filtering
  const filteredData = proofOfPlayData.filter((item: ProofOfPlayData) => {
    const matchesSearch = item.inventoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.creativeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesInventory = inventoryFilter === "all" || item.inventoryName === inventoryFilter;
    const matchesCreative = creativeFilter === "all" || item.creativeName === creativeFilter;
    
    // Date filtering
    const capturedDate = new Date(item.capturedAt);
    const now = new Date();
    let matchesDate = true;
    
    if (dateFilter === "today") {
      matchesDate = capturedDate.toDateString() === now.toDateString();
    } else if (dateFilter === "last7days") {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = capturedDate >= sevenDaysAgo;
    } else if (dateFilter === "thisMonth") {
      matchesDate = capturedDate.getMonth() === now.getMonth() && capturedDate.getFullYear() === now.getFullYear();
    }
    
    // Time filtering
    const capturedHour = capturedDate.getHours();
    let matchesTime = true;
    
    if (timeFilter === "morning") {
      matchesTime = capturedHour >= 6 && capturedHour < 12;
    } else if (timeFilter === "afternoon") {
      matchesTime = capturedHour >= 12 && capturedHour < 18;
    } else if (timeFilter === "evening") {
      matchesTime = capturedHour >= 18 || capturedHour < 6;
    }
    
    return matchesSearch && matchesStatus && matchesInventory && matchesCreative && matchesDate && matchesTime;
  }).sort((a: ProofOfPlayData, b: ProofOfPlayData) => {
    if (sortBy === "newest") {
      return new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime();
    } else if (sortBy === "status") {
      return a.status.localeCompare(b.status);
    }
    return 0;
  });

  // API mutations for approval/rejection actions
  const approveImageMutation = useMutation({
    mutationFn: (data: { id: number; approvedBy: string }) =>
      fetch(`/api/proof-of-play/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved', approvedBy: data.approvedBy })
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proof-of-play', campaignId] });
      toast({ title: "Success", description: "Image approved successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to approve image.", variant: "destructive" });
    }
  });

  const rejectImageMutation = useMutation({
    mutationFn: (data: { id: number; rejectedBy: string; rejectionReason: string }) =>
      fetch(`/api/proof-of-play/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'rejected', 
          rejectedBy: data.rejectedBy, 
          rejectionReason: data.rejectionReason 
        })
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proof-of-play', campaignId] });
      toast({ title: "Success", description: "Image rejected successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to reject image.", variant: "destructive" });
    }
  });

  const remapImageMutation = useMutation({
    mutationFn: (data: { 
      id: number; 
      inventoryName: string; 
      creativeName: string; 
      schedulePeriod: string; 
      notes: string; 
    }) =>
      fetch(`/api/proof-of-play/${data.id}/remap`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proof-of-play', campaignId] });
      toast({ title: "Success", description: "Remapping saved successfully." });
      setShowRemappingDialog(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save remapping.", variant: "destructive" });
    }
  });

  const webcamSyncMutation = useMutation({
    mutationFn: () => fetch(`/api/webcam-sync?campaignId=${campaignId}`, { method: 'POST' }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proof-of-play', campaignId] });
      toast({ title: "Success", description: "Webcam sync completed successfully." });
      setShowWebcamPreview(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Webcam sync failed.", variant: "destructive" });
    }
  });

  // Enhanced action handlers
  const handleApproveImage = (id: number) => {
    approveImageMutation.mutate({ id, approvedBy: "Current User" });
  };

  const handleRejectImage = (id: number, reason: string) => {
    rejectImageMutation.mutate({ id, rejectedBy: "Current User", rejectionReason: reason });
  };

  const handleBulkAction = (action: string) => {
    setShowBulkConfirm({ action, count: selectedImages.length });
  };

  const confirmBulkAction = () => {
    if (!showBulkConfirm) return;
    
    selectedImages.forEach(id => {
      if (showBulkConfirm.action === "approve") {
        approveImageMutation.mutate({ id, approvedBy: "Current User" });
      } else if (showBulkConfirm.action === "reject") {
        rejectImageMutation.mutate({ id, rejectedBy: "Current User", rejectionReason: "Bulk rejection" });
      }
    });
    
    setSelectedImages([]);
    setShowBulkActions(false);
    setShowBulkConfirm(null);
  };

  const handleWebcamSync = () => {
    webcamSyncMutation.mutate();
  };

  // Export functions
  const handleDownloadReport = () => {
    window.open(`/api/proof-of-play/report.pdf?campaignId=${campaignId}`, '_blank');
  };

  const handleExportCSV = () => {
    window.open(`/api/proof-of-play/export.csv?campaignId=${campaignId}`, '_blank');
  };

  // File upload function
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setUploadedImages(prev => [...prev, ...newFiles]);
      event.target.value = '';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>;
    }
  };

  const getInventoryOptions = () => {
    const inventories = Array.from(new Set(proofOfPlayData.map((item: ProofOfPlayData) => item.inventoryName)));
    return inventories;
  };

  const getCreativeOptions = () => {
    const creatives = Array.from(new Set(proofOfPlayData.map((item: ProofOfPlayData) => item.creativeName)));
    return creatives;
  };

  // Effect to show bulk actions when images are selected
  useEffect(() => {
    setShowBulkActions(selectedImages.length > 0);
  }, [selectedImages]);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/campaigns")}
                className="text-gray-600"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Campaigns
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Proof of Play Management</h1>
                <p className="text-sm text-gray-500">Campaign {campaignId} • {filteredData.length} Images</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Live Webcam Sync */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleWebcamSync}
                disabled={webcamSyncMutation.isPending}
                className="text-blue-600 border-blue-600"
              >
                <Camera className="w-4 h-4 mr-2" />
                {webcamSyncMutation.isPending ? "Syncing..." : "Sync Webcam"}
              </Button>
              
              {/* Export Options */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={handleDownloadReport}>
                    <Download className="w-4 h-4 mr-2" />
                    Download Report (PDF)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportCSV}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search by inventory, creative, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-80"
                />
              </div>
              
              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              {/* Date Filter */}
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="last7days">Last 7 Days</SelectItem>
                  <SelectItem value="thisMonth">This Month</SelectItem>
                </SelectContent>
              </Select>

              {/* Time Filter */}
              <Select value={timeFilter} onValueChange={setTimeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Times</SelectItem>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="evening">Evening</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Options */}
            <div className="flex items-center space-x-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="status">By Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {showBulkActions && (
          <div className="bg-blue-50 border-b border-blue-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-blue-900">
                  {selectedImages.length} image{selectedImages.length !== 1 ? 's' : ''} selected
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction("approve")}
                  className="text-green-600 border-green-600"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve All
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction("reject")}
                  className="text-red-600 border-red-600"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject All
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedImages([])}
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Images Grid */}
        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
              <span className="ml-2 text-gray-600">Loading proof of play images...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredData.map((item: ProofOfPlayData) => (
                <Card key={item.id} className={`relative overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  selectedImages.includes(item.id) ? 'ring-2 ring-blue-500' : ''
                } ${
                  item.status === 'approved' ? 'border-green-200' : 
                  item.status === 'rejected' ? 'border-red-200' : 'border-gray-200'
                }`}>
                  <div className="aspect-w-16 aspect-h-9 relative">
                    <img
                      src={item.imageUrl}
                      alt={`Proof of play for ${item.inventoryName}`}
                      className="w-full h-48 object-cover"
                      onClick={() => setShowImageDetails(item)}
                    />
                    
                    {/* Selection Checkbox */}
                    <div className="absolute top-2 left-2">
                      <input
                        type="checkbox"
                        checked={selectedImages.includes(item.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedImages(prev => [...prev, item.id]);
                          } else {
                            setSelectedImages(prev => prev.filter(id => id !== item.id));
                          }
                        }}
                        className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                      />
                    </div>
                    
                    {/* Status Badge */}
                    <div className="absolute top-2 right-2">
                      {getStatusBadge(item.status)}
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-sm truncate">{item.inventoryName}</h3>
                        {/* CMS Mapping Badge */}
                        <div className="flex items-center">
                          {item.isAutoMapped ? (
                            <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                              Auto-mapped
                            </Badge>
                          ) : (
                            <div className="group relative">
                              <Info className="w-4 h-4 text-amber-500" />
                              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                Manual mapping required
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-600 truncate">{item.creativeName}</p>
                      <p className="text-xs text-gray-500">{item.schedulePeriod}</p>
                      
                      <div className="flex items-center text-xs text-gray-500">
                        <Clock className="w-3 h-3 mr-1" />
                        {format(new Date(item.capturedAt), 'MMM dd, HH:mm')}
                      </div>
                      
                      <div className="flex items-center text-xs text-gray-500">
                        <MapPin className="w-3 h-3 mr-1" />
                        <span className="truncate">{item.location}</span>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-2">
                        {item.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleApproveImage(item.id)}
                              className="text-green-600 border-green-600 hover:bg-green-50"
                            >
                              <CheckCircle className="w-3 h-3" />
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 border-red-600 hover:bg-red-50"
                                >
                                  <XCircle className="w-3 h-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Reject Image</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Textarea
                                    placeholder="Enter rejection reason..."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                  />
                                  <div className="flex justify-end space-x-2">
                                    <Button variant="outline">Cancel</Button>
                                    <Button
                                      onClick={() => {
                                        handleRejectImage(item.id, rejectionReason);
                                        setRejectionReason("");
                                      }}
                                      className="bg-red-600 hover:bg-red-700 text-white"
                                    >
                                      Reject
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </>
                        )}
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="ghost">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => setShowImageDetails(item)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setShowRemappingDialog(item)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Remap
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bulk Confirmation Dialog */}
      {showBulkConfirm && (
        <AlertDialog open={!!showBulkConfirm} onOpenChange={() => setShowBulkConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Bulk Action</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to {showBulkConfirm.action} {showBulkConfirm.count} image{showBulkConfirm.count !== 1 ? 's' : ''}?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowBulkConfirm(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmBulkAction}>
                {showBulkConfirm.action === 'approve' ? 'Approve' : 'Reject'} {showBulkConfirm.count} Image{showBulkConfirm.count !== 1 ? 's' : ''}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Remapping Dialog */}
      {showRemappingDialog && (
        <Dialog open={!!showRemappingDialog} onOpenChange={() => setShowRemappingDialog(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Remap Proof of Play</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Inventory Name</label>
                <Input defaultValue={showRemappingDialog.inventoryName} />
              </div>
              <div>
                <label className="text-sm font-medium">Creative Name</label>
                <Input defaultValue={showRemappingDialog.creativeName} />
              </div>
              <div>
                <label className="text-sm font-medium">Schedule Period</label>
                <Input defaultValue={showRemappingDialog.schedulePeriod} />
              </div>
              <div>
                <label className="text-sm font-medium">Notes</label>
                <Textarea defaultValue={showRemappingDialog.notes || ""} />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowRemappingDialog(null)}>Cancel</Button>
                <Button 
                  onClick={() => {
                    remapImageMutation.mutate({
                      id: showRemappingDialog.id,
                      inventoryName: showRemappingDialog.inventoryName,
                      creativeName: showRemappingDialog.creativeName,
                      schedulePeriod: showRemappingDialog.schedulePeriod,
                      notes: showRemappingDialog.notes || ""
                    });
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Save Remapping
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}