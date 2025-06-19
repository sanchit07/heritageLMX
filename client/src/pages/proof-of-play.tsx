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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowLeft, Search, Filter, Download, Camera, Calendar, Clock, MapPin, Eye, CheckCircle, XCircle, Trash2, Edit, MoreHorizontal, Upload, RefreshCw, AlertTriangle, Image as ImageIcon, Info } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { ProofOfPlay } from "@shared/schema";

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
  const { data: proofOfPlayData = [], isLoading } = useQuery<ProofOfPlayData[]>(
    ["proof-of-play", campaignId],
    () => fetch(`/api/proof-of-play?campaignId=${campaignId}`).then(res => res.json()),
    {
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
    }
  );

  // Enhanced filter and search logic with date/time filtering
  const filteredData = proofOfPlayData.filter(item => {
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
  }).sort((a, b) => {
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
      }),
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
      }),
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
      }),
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
    mutationFn: () => fetch(`/api/webcam-sync?campaignId=${campaignId}`, { method: 'POST' }),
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
      
      // Reset the input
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

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Proof of Play Management</h1>
              <p className="text-sm text-gray-600">Campaign: Landmark Demo Campaign</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/campaigns/delivery-summary/1")}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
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
                    Export Approved Images
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Download className="w-4 h-4 mr-2" />
                    Export Report (PDF)
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Download className="w-4 h-4 mr-2" />
                    Export Data (CSV)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => document.getElementById('file-upload')?.click()}
                className="gap-2 text-red-600 border-red-300"
              >
                <Upload className="w-4 h-4" />
                Upload Images
              </Button>
              <input
                id="file-upload"
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
        </div>



        {/* Filters and Search */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input 
                type="text" 
                placeholder="Search inventories, creatives, locations..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="pl-10" 
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={inventoryFilter} onValueChange={setInventoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Inventory" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Inventories</SelectItem>
                  <SelectItem value="Plus Street Tower">Plus Street Tower</SelectItem>
                  <SelectItem value="Digital Billboard Alpha">Digital Billboard Alpha</SelectItem>
                  <SelectItem value="Highway Billboard Beta">Highway Billboard Beta</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={creativeFilter} onValueChange={setCreativeFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Creative" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Creatives</SelectItem>
                  <SelectItem value="Summer Campaign Creative">Summer Campaign Creative</SelectItem>
                  <SelectItem value="Brand Awareness Campaign">Brand Awareness Campaign</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 text-red-600 border-red-300"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="w-4 h-4" />
                Sync Webcam
              </Button>
            </div>
          </div>
          
          {/* Bulk Actions */}
          {selectedImages.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <span className="text-sm text-red-700">
                {selectedImages.length} image{selectedImages.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex gap-2 ml-auto">
                <Button size="sm" onClick={handleBulkApproval} className="bg-green-600 hover:bg-green-700 text-white">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Approve All
                </Button>
                <Button size="sm" variant="outline" onClick={handleBulkRejection} className="border-red-300 text-red-600">
                  <XCircle className="w-4 h-4 mr-1" />
                  Reject All
                </Button>
                <Button size="sm" variant="outline" onClick={handleBulkDelete} className="border-red-300 text-red-600">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete All
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Stats Summary */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="grid grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-red-600" />
                <div>
                  <div className="text-2xl font-bold text-red-600">{mockProofOfPlayData.length}</div>
                  <div className="text-sm text-gray-600">Total Images</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <div>
                  <div className="text-2xl font-bold text-yellow-600">
                    {mockProofOfPlayData.filter(item => item.status === "pending").length}
                  </div>
                  <div className="text-sm text-gray-600">Pending Review</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {mockProofOfPlayData.filter(item => item.status === "approved").length}
                  </div>
                  <div className="text-sm text-gray-600">Approved</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-600" />
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {mockProofOfPlayData.filter(item => item.status === "rejected").length}
                  </div>
                  <div className="text-sm text-gray-600">Rejected</div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Main Content - Image Grid */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredData.map((item) => (
              <Card key={item.id} className={`relative border ${selectedImages.includes(item.id) ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
                <CardHeader className="p-0">
                  <div className="relative">
                    <img 
                      src={item.imageUrl} 
                      alt={`Proof of Play for ${item.inventoryName}`}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    <div className="absolute top-2 left-2">
                      {getStatusBadge(item.status)}
                    </div>
                    <div className="absolute top-2 right-2 flex gap-1">
                      <input
                        type="checkbox"
                        checked={selectedImages.includes(item.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedImages([...selectedImages, item.id]);
                          } else {
                            setSelectedImages(selectedImages.filter(id => id !== item.id));
                          }
                        }}
                        className="w-4 h-4 text-red-600 rounded"
                      />
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div>
                      <h3 className="font-semibold text-sm">{item.inventoryName}</h3>
                      <p className="text-xs text-gray-600">{item.location}</p>
                    </div>
                    
                    <div className="text-xs space-y-1">
                      <div><strong>Creative:</strong> {item.creativeName}</div>
                      <div><strong>Schedule:</strong> {item.schedulePeriod}</div>
                      <div><strong>Captured:</strong> {format(new Date(item.capturedAt), "MMM dd, yyyy HH:mm")}</div>
                    </div>
                    
                    {item.status === "rejected" && item.rejectionReason && (
                      <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                        <strong>Rejection Reason:</strong> {item.rejectionReason}
                      </div>
                    )}
                    
                    {item.notes && (
                      <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                        <strong>Notes:</strong> {item.notes}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 mt-4">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setShowImageDetails(item)}
                      className="flex-1 text-xs"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Details
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline" className="px-2">
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {item.status === "pending" && (
                          <>
                            <DropdownMenuItem className="text-green-600">
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuItem onClick={() => setShowRemappingDialog(item)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Remap
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {filteredData.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No images found</h3>
              <p className="text-gray-600">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Image Details Dialog */}
      {showImageDetails && (
        <Dialog open={!!showImageDetails} onOpenChange={() => setShowImageDetails(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Proof of Play Details</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <img 
                  src={showImageDetails.imageUrl} 
                  alt="Proof of Play"
                  className="w-full rounded-lg"
                />
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">Inventory Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><strong>Name:</strong> {showImageDetails.inventoryName}</div>
                    <div><strong>Location:</strong> {showImageDetails.location}</div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold">Creative & Schedule</h3>
                  <div className="space-y-2 text-sm">
                    <div><strong>Creative:</strong> {showImageDetails.creativeName}</div>
                    <div><strong>Schedule Period:</strong> {showImageDetails.schedulePeriod}</div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold">Capture Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><strong>Captured At:</strong> {format(new Date(showImageDetails.capturedAt), "MMM dd, yyyy HH:mm:ss")}</div>
                    <div><strong>Status:</strong> {getStatusBadge(showImageDetails.status)}</div>
                  </div>
                </div>
                
                {showImageDetails.status === "approved" && showImageDetails.approvedBy && (
                  <div>
                    <h3 className="font-semibold text-green-600">Approval Information</h3>
                    <div className="space-y-2 text-sm">
                      <div><strong>Approved By:</strong> {showImageDetails.approvedBy}</div>
                    </div>
                  </div>
                )}
                
                {showImageDetails.status === "rejected" && (
                  <div>
                    <h3 className="font-semibold text-red-600">Rejection Information</h3>
                    <div className="space-y-2 text-sm">
                      <div><strong>Rejected By:</strong> {showImageDetails.rejectedBy}</div>
                      <div><strong>Reason:</strong> {showImageDetails.rejectionReason}</div>
                    </div>
                  </div>
                )}
                
                {showImageDetails.notes && (
                  <div>
                    <h3 className="font-semibold">Notes</h3>
                    <p className="text-sm text-gray-600">{showImageDetails.notes}</p>
                  </div>
                )}
                
                <div className="flex gap-2 pt-4">
                  {showImageDetails.status === "pending" && (
                    <>
                      <Button className="bg-green-600 hover:bg-green-700 text-white">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button variant="outline" className="border-red-300 text-red-600">
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Remapping Dialog */}
      {showRemappingDialog && (
        <Dialog open={!!showRemappingDialog} onOpenChange={() => setShowRemappingDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remap Proof of Play</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Inventory</label>
                <Select defaultValue={showRemappingDialog.inventoryName}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Plus Street Tower">Plus Street Tower</SelectItem>
                    <SelectItem value="Digital Billboard Alpha">Digital Billboard Alpha</SelectItem>
                    <SelectItem value="Highway Billboard Beta">Highway Billboard Beta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Creative</label>
                <Select defaultValue={showRemappingDialog.creativeName}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Summer Campaign Creative">Summer Campaign Creative</SelectItem>
                    <SelectItem value="Brand Awareness Campaign">Brand Awareness Campaign</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Schedule Period</label>
                <Select defaultValue={showRemappingDialog.schedulePeriod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Jun 15 - Jun 30, 2025">Jun 15 - Jun 30, 2025</SelectItem>
                    <SelectItem value="Jul 01 - Jul 15, 2025">Jul 01 - Jul 15, 2025</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <Textarea 
                  placeholder="Add notes about the remapping..."
                  defaultValue={showRemappingDialog.notes || ""}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  Save Remapping
                </Button>
                <Button variant="outline" onClick={() => setShowRemappingDialog(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}