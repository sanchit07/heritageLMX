import { useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Search,
  Edit,
  Download,
  Play,
  Check,
  X as XIcon
} from "lucide-react";

// Mock data for assigned creatives
const mockAssignedCreatives = [
  {
    id: "CRE-001",
    name: "Summer Campaign Video 01",
    format: "MP4",
    status: "approved" as const,
    duration: 30,
    size: "1920x1080",
    sovPercentage: 15,
    adPlays: 1500,
    inventories: 2,
    assignedBy: "John Doe",
    assignedDate: "2025-06-10"
  },
  {
    id: "CRE-002", 
    name: "Product Launch Banner",
    format: "JPG",
    status: "pending" as const,
    duration: 15,
    size: "1920x1080",
    sovPercentage: 25,
    adPlays: 2800,
    inventories: 3,
    assignedBy: "Sarah Smith",
    assignedDate: "2025-06-11"
  },
  {
    id: "CRE-003",
    name: "Brand Awareness Spot",
    format: "MP4", 
    status: "rejected" as const,
    duration: 20,
    size: "1080x1920",
    sovPercentage: 10,
    adPlays: 800,
    inventories: 1,
    assignedBy: "Mike Johnson",
    assignedDate: "2025-06-12"
  },
  {
    id: "CRE-004",
    name: "Holiday Special Promo",
    format: "MP4",
    status: "approved" as const,
    duration: 45,
    size: "1920x1080", 
    sovPercentage: 30,
    adPlays: 3200,
    inventories: 4,
    assignedBy: "Lisa Chen",
    assignedDate: "2025-06-13"
  }
];

export default function AssignCreatives() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedCreative, setSelectedCreative] = useState<typeof mockAssignedCreatives[0] | null>(null);

  const handleEditCreative = (creative: typeof mockAssignedCreatives[0]) => {
    setSelectedCreative(creative);
    setShowEditDialog(true);
  };

  const handleApproveCreative = () => {
    toast({
      title: "Creative approved",
      description: "The creative has been approved and is ready for deployment.",
    });
    setShowEditDialog(false);
  };

  const handleRejectCreative = () => {
    toast({
      title: "Creative rejected",
      description: "The creative has been rejected and requires revision.",
    });
    setShowEditDialog(false);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Assign Creatives</h1>
              <p className="text-gray-600 mt-1">Manage and edit assigned creatives for this campaign</p>
            </div>
            <div className="text-sm text-gray-500">
              Campaign: Landmark Demo Campaign
            </div>
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">8</div>
              <div className="text-sm text-gray-600">Total Inventories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">15</div>
              <div className="text-sm text-gray-600">Total Schedules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">8,300</div>
              <div className="text-sm text-gray-600">Planned Ad Plays</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{mockAssignedCreatives.length}</div>
              <div className="text-sm text-gray-600">Uploaded Creatives</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6 max-w-7xl mx-auto w-full">
        {/* Search and Add New Creative */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input 
              placeholder="Search assigned creatives..." 
              className="pl-10"
            />
          </div>
          <Button 
            onClick={() => setLocation("/campaigns/assign-creatives/new")}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Assign New Creative
          </Button>
        </div>

        {/* Assigned Creatives List */}
        <div className="bg-white border rounded-lg">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold">Assigned Creatives</h2>
            <p className="text-sm text-gray-600">{mockAssignedCreatives.length} creatives assigned to this campaign</p>
          </div>

          <div className="divide-y divide-gray-200">
            {mockAssignedCreatives.map((creative) => (
              <div key={creative.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-gray-900">{creative.name}</h3>
                      <Badge variant={
                        creative.status === 'approved' ? 'default' : 
                        creative.status === 'pending' ? 'secondary' : 'destructive'
                      }>
                        {creative.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {creative.format}
                      </Badge>
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-1">
                      ID: {creative.id}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Resolution:</span>
                        <div className="font-medium">{creative.size}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Duration:</span>
                        <div className="font-medium">{creative.duration}s</div>
                      </div>
                      <div>
                        <span className="text-gray-500">SOV%:</span>
                        <div className="font-medium">{creative.sovPercentage}%</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Inventories:</span>
                        <div className="font-medium">{creative.inventories}</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                      <div>
                        <span className="text-gray-500">Ad Plays:</span>
                        <div className="font-medium">{creative.adPlays.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Assigned by:</span>
                        <div className="font-medium">{creative.assignedBy}</div>
                        <div className="text-xs text-gray-500">
                          {new Date(creative.assignedDate).toLocaleDateString('en-US', { 
                            month: 'short', day: 'numeric', year: 'numeric' 
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-6">
                    <Button variant="outline" size="sm">
                      <Play className="w-4 h-4 mr-1" />
                      Preview
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditCreative(creative)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          <Button 
            variant="outline" 
            onClick={() => setLocation("/campaigns/plan")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous: Schedule
          </Button>
          
          <Button 
            onClick={() => setLocation("/campaigns/review-proposal/1")}
            className="flex items-center gap-2"
          >
            Next: Final Proposal
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Edit Creative Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>Edit Creative</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            <div className="space-y-6">
              {/* Creative Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Creative Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Name:</span>
                    <div className="font-medium">{selectedCreative?.name}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">ID:</span>
                    <div className="font-medium">{selectedCreative?.id}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Resolution:</span>
                    <div className="font-medium">{selectedCreative?.size}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <div className="font-medium">{selectedCreative?.duration}s</div>
                  </div>
                </div>
              </div>

              {/* Schedule Configuration */}
              <div className="space-y-4">
                <h3 className="font-medium">Schedule Configuration</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Date</label>
                    <Input type="date" defaultValue="2025-06-15" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Date</label>
                    <Input type="date" defaultValue="2025-06-30" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Time</label>
                    <Input type="time" defaultValue="06:00" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Time</label>
                    <Input type="time" defaultValue="22:00" />
                  </div>
                </div>
              </div>

              {/* Signal Configuration */}
              <div className="space-y-4">
                <h3 className="font-medium">Signal & Rules Configuration</h3>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Signal Type</label>
                  <Select defaultValue="auto">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Signal</SelectItem>
                      <SelectItem value="manual">Manual Signal</SelectItem>
                      <SelectItem value="triggered">Triggered Signal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Playback Rules</label>
                  <Select defaultValue="standard">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard Rotation</SelectItem>
                      <SelectItem value="priority">Priority Playback</SelectItem>
                      <SelectItem value="conditional">Conditional Rules</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-4 border-t">
                <Button variant="outline" className="flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Preview Creative
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
                <div className="flex-1"></div>
                <Button 
                  variant="outline" 
                  className="flex items-center gap-2 text-red-600 hover:text-red-700"
                  onClick={handleRejectCreative}
                >
                  <XIcon className="w-4 h-4" />
                  Reject
                </Button>
                <Button 
                  className="flex items-center gap-2"
                  onClick={handleApproveCreative}
                >
                  <Check className="w-4 h-4" />
                  Approve
                </Button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}