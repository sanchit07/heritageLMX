import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Search,
  Edit,
  ArrowLeft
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

export default function CreativesPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCreatives = mockAssignedCreatives.filter(creative =>
    creative.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creative.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditCreative = (creativeId: string) => {
    // Navigate to edit creative page (to be implemented)
    console.log("Edit creative:", creativeId);
  };

  const handleAssignCreative = () => {
    // Navigate to assign creative page (to be implemented)
    console.log("Assign new creative");
  };

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/campaigns")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Campaigns
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Creatives</h1>
              <p className="text-gray-600 mt-1">Manage creatives for Landmark Demo Campaign</p>
            </div>
          </div>
          <Button 
            onClick={handleAssignCreative}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Assign Creative
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input 
            placeholder="Search creatives..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Creatives List */}
      <div className="p-6">
        <div className="bg-white border rounded-lg">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold">Assigned Creatives</h2>
            <p className="text-sm text-gray-600">{filteredCreatives.length} creatives found</p>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredCreatives.map((creative) => (
              <div key={creative.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">{creative.name}</h3>
                        <p className="text-sm text-gray-500">{creative.id}</p>
                      </div>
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
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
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
                        <div className="text-xs text-gray-500">{creative.adPlays.toLocaleString()} ad plays</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Inventories:</span>
                        <div className="font-medium">{creative.inventories}</div>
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
                      <div className="flex items-center">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleEditCreative(creative.id)}
                          className="flex items-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredCreatives.length === 0 && (
            <div className="p-12 text-center">
              <div className="text-gray-500 mb-4">No creatives found</div>
              <Button 
                onClick={handleAssignCreative}
                className="flex items-center gap-2"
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