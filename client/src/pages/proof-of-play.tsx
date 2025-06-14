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
import { ArrowLeft, Search, Filter, Download, Camera, Calendar, Clock, MapPin, Eye, CheckCircle, XCircle, Trash2, Edit, MoreHorizontal, Upload, RefreshCw, AlertTriangle, Image as ImageIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import type { ProofOfPlay } from "@shared/schema";

interface ProofOfPlayData extends ProofOfPlay {
  id: number;
  imageUrl: string;
  capturedAt: string;
  status: "pending" | "approved" | "rejected";
  inventoryName: string;
  creativeName: string;
  schedulePeriod: string;
  location: string;
  approvedBy?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  notes?: string;
}

export default function ProofOfPlayPage() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [inventoryFilter, setInventoryFilter] = useState("all");
  const [creativeFilter, setCreativeFilter] = useState("all");
  const [selectedImages, setSelectedImages] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showImageDetails, setShowImageDetails] = useState<ProofOfPlayData | null>(null);
  const [showRemappingDialog, setShowRemappingDialog] = useState<ProofOfPlayData | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mock data for demonstration - in real app, this would come from API
  const mockProofOfPlayData: ProofOfPlayData[] = [
    {
      id: 1,
      campaignId: 1,
      inventoryId: 1,
      inventoryName: "Plus Street Tower",
      creativeId: "CR001",
      creativeName: "Summer Campaign Creative",
      scheduleId: "SCH001", 
      schedulePeriod: "Jun 15 - Jun 30, 2025",
      imageUrl: "/api/placeholder/400/300",
      capturedAt: "2025-06-15T08:30:00Z",
      status: "pending",
      location: "Downtown Plaza, Kuala Lumpur",
      notes: "",
    },
    {
      id: 2,
      campaignId: 1,
      inventoryId: 2,
      inventoryName: "Digital Billboard Alpha",
      creativeId: "CR001",
      creativeName: "Summer Campaign Creative",
      scheduleId: "SCH002",
      schedulePeriod: "Jun 15 - Jun 30, 2025", 
      imageUrl: "/api/placeholder/400/300",
      capturedAt: "2025-06-15T09:15:00Z",
      status: "approved",
      location: "Shopping Center, Petaling Jaya",
      approvedBy: "John Manager",
      notes: "Clear visibility, good quality display",
    },
    {
      id: 3,
      campaignId: 1,
      inventoryId: 3,
      inventoryName: "Highway Billboard Beta",
      creativeId: "CR002",
      creativeName: "Brand Awareness Campaign",
      scheduleId: "SCH003",
      schedulePeriod: "Jun 15 - Jun 30, 2025",
      imageUrl: "/api/placeholder/400/300", 
      capturedAt: "2025-06-15T10:45:00Z",
      status: "rejected",
      location: "NKVE Highway, Selangor",
      rejectedBy: "Sarah Quality",
      rejectionReason: "Creative not displaying correctly",
      notes: "Technical issue with display",
    },
  ];

  // Filter and search logic
  const filteredData = mockProofOfPlayData.filter(item => {
    const matchesSearch = item.inventoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.creativeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesInventory = inventoryFilter === "all" || item.inventoryName === inventoryFilter;
    const matchesCreative = creativeFilter === "all" || item.creativeName === creativeFilter;
    
    return matchesSearch && matchesStatus && matchesInventory && matchesCreative;
  });

  // Webcam functions
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setWebcamActive(true);
      }
    } catch (error) {
      console.error("Error accessing webcam:", error);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setWebcamActive(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        // In real app, would upload the captured image
        console.log("Image captured");
      }
    }
  };

  const handleBulkApproval = () => {
    console.log("Bulk approving images:", selectedImages);
    setSelectedImages([]);
    setShowBulkActions(false);
  };

  const handleBulkRejection = () => {
    console.log("Bulk rejecting images:", selectedImages);
    setSelectedImages([]);
    setShowBulkActions(false);
  };

  const handleBulkDelete = () => {
    console.log("Bulk deleting images:", selectedImages);
    setSelectedImages([]);
    setShowBulkActions(false);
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
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/campaigns/delivery-summary/1")}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Proof of Play Management</h1>
                <p className="text-sm text-gray-600">Campaign: Landmark Demo Campaign</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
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
                onClick={webcamActive ? stopWebcam : startWebcam}
                className={`gap-2 ${webcamActive ? 'text-red-600 border-red-300' : 'text-red-600 border-red-300'}`}
              >
                <Camera className="w-4 h-4" />
                {webcamActive ? 'Stop Webcam' : 'Start Webcam'}
              </Button>
            </div>
          </div>
        </div>

        {/* Webcam Section */}
        {webcamActive && (
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className="relative">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  className="w-48 h-36 bg-black rounded-lg"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              <div className="flex flex-col gap-2">
                <Button onClick={captureImage} className="bg-red-600 hover:bg-red-700 text-white gap-2">
                  <Camera className="w-4 h-4" />
                  Capture Image
                </Button>
                <p className="text-xs text-gray-600">
                  Point webcam at inventory display to capture proof of play
                </p>
              </div>
            </div>
          </div>
        )}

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
              
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-4 h-4" />
                More Filters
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