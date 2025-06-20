import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft,
  Search,
  MoreHorizontal,
  CheckCircle,
  Trash2,
  Edit,
  Eye
} from "lucide-react";

// Mock Content Hub creatives - available creatives to assign
const mockContentHubCreatives = [
  {
    id: "ch-001",
    name: "Group__48107204",
    filename: "Group__48107204.png",
    resolution: "576x960",
    fileSize: "358.85 kB", 
    duration: "0 Seconds",
    status: "Accepted",
    thumbnail: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2ZmNjY2NiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiI+R3JvdXBfXzQ4MTA3MjA0PC90ZXh0Pjwvc3ZnPg=="
  },
  {
    id: "ch-002", 
    name: "Alloy_576x960_pn",
    filename: "Alloy_576x960_pn.png",
    resolution: "576x960",
    fileSize: "610.33 kB",
    duration: "0 Seconds", 
    status: "Accepted",
    thumbnail: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iIzMzNjZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiI+QWxsb3lfNTc2eDk2MF9wbjwvdGV4dD48L3N2Zz4="
  }
];

// Mock creative requirements based on campaign inventory
const mockCreativeRequirements = [
  {
    id: "req-001",
    resolution: "576x960 (W x H) px",
    format: "IMAGE",
    duration: "0 Sec",
    status: "Active",
    filename: "Group__48107204.png",
    fileType: "image/png",
    thumbnail: "/api/placeholder/80/60"
  }
];

// Mock inventory data for 576x960 resolution
const inventoriesFor576x960 = [
  { id: "all", name: "All Inventories", count: 8 },
  { id: "inv1", name: "Times Square Digital - Site A", location: "New York, NY", status: "active" },
  { id: "inv2", name: "Downtown Mall Screen", location: "Los Angeles, CA", status: "active" },
  { id: "inv3", name: "Metro Station Display", location: "Chicago, IL", status: "active" },
  { id: "inv4", name: "Airport Terminal B", location: "Miami, FL", status: "active" },
  { id: "inv5", name: "Shopping Center Plaza", location: "Dallas, TX", status: "active" },
  { id: "inv6", name: "Business District LED", location: "San Francisco, CA", status: "active" },
  { id: "inv7", name: "University Campus Board", location: "Boston, MA", status: "active" },
  { id: "inv8", name: "Highway Junction Screen", location: "Denver, CO", status: "active" }
];

export default function AssignCreativePage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCreatives, setSelectedCreatives] = useState<string[]>([]);
  const [selectedInventory, setSelectedInventory] = useState<string>("all");

  const campaignId = params.id;
  const campaignName = "Alloy Display 360";

  const filteredCreatives = mockContentHubCreatives.filter(creative =>
    creative.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creative.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBack = () => {
    setLocation(`/campaigns/creatives/${campaignId}`);
  };

  const handleCreativeSelect = (creativeId: string) => {
    setSelectedCreatives(prev => 
      prev.includes(creativeId) 
        ? prev.filter(id => id !== creativeId)
        : [...prev, creativeId]
    );
  };

  const handleCancel = () => {
    setLocation(`/campaigns/creatives/${campaignId}`);
  };

  const handleSave = () => {
    console.log("Saving assigned creatives:", selectedCreatives);
    // Navigate back after saving
    setLocation(`/campaigns/creatives/${campaignId}`);
  };

  const handleRemoveCreative = () => {
    console.log("Removing assigned creative");
    // Handle creative removal logic
  };

  const handleEditCreative = () => {
    console.log("Editing creative");
    // Navigate to edit creative page
  };

  const handlePreviewCreative = () => {
    console.log("Previewing creative");
    // Handle creative preview
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{campaignName}</h1>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white px-6 py-3 border-b border-gray-200">
        <p className="text-sm text-gray-600">
          Please use the transcoder to upload the right format for each creative requirement as listed below. 
          After assigning creatives, you can use <span className="font-medium">"Edit Creative"</span> to configure delivery timings 
          and weather signals for conditional playback when specific weather conditions are met.
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Creative Requirements */}
        <div className="w-2/3 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6">
            {/* Requirement Item */}
            <div className="border border-gray-200 rounded-lg">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg text-gray-900">
                    1. 576x960 (W x H) px
                  </h3>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">IMAGE</span>
                  </div>
                </div>
              </div>
              
              {/* Assigned Creative */}
              <div className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-blue-500 rounded text-white flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <div className="w-16 h-12 bg-red-400 rounded flex items-center justify-center overflow-hidden">
                    <img 
                      src={mockCreativeRequirements[0].thumbnail} 
                      alt="Creative thumbnail"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">Group__48107204.png</span>
                      <span className="text-sm text-gray-500">image/png</span>
                    </div>
                    <div className="text-sm text-gray-500">0 Sec</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="default" className="bg-green-100 text-green-700 border-green-200">
                      Active
                    </Badge>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500 font-medium">Assign to:</span>
                      <Select value={selectedInventory} onValueChange={setSelectedInventory}>
                        <SelectTrigger className="w-48 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {inventoriesFor576x960.map((inventory) => (
                            <SelectItem key={inventory.id} value={inventory.id}>
                              {inventory.id === "all" ? (
                                <span className="font-medium">{inventory.name} ({inventory.count})</span>
                              ) : (
                                <div className="flex flex-col">
                                  <span className="font-medium">{inventory.name}</span>
                                  <span className="text-xs text-gray-500">{inventory.location}</span>
                                </div>
                              )}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      
                      <DropdownMenuItem onClick={handlePreviewCreative}>
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={handleRemoveCreative}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove Creative
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Content Hub */}
        <div className="w-1/3 bg-white flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Content Hub</h3>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  SL
                </Button>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-3">
              Showing supported resolutions only
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search Creatives" 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Creative Grid */}
          <div className="flex-1 overflow-auto p-6">
            <div className="grid grid-cols-2 gap-4">
              {filteredCreatives.map((creative) => (
                <div
                  key={creative.id}
                  onClick={() => handleCreativeSelect(creative.id)}
                  className={`bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:shadow-md transition-shadow ${
                    selectedCreatives.includes(creative.id) ? "ring-2 ring-blue-500" : ""
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="aspect-square bg-gray-100 rounded-md mb-3 flex items-center justify-center relative overflow-hidden">
                    <img 
                      src={creative.thumbnail} 
                      alt={creative.name}
                      className="w-full h-full object-cover"
                    />
                    {selectedCreatives.includes(creative.id) && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle className="w-5 h-5 text-blue-500 bg-white rounded-full" />
                      </div>
                    )}
                  </div>

                  {/* Creative Info */}
                  <div className="text-center">
                    <h4 className="font-medium text-sm text-gray-900 mb-1 truncate">
                      {creative.name}
                    </h4>
                    <div className="text-xs text-gray-500 mb-1">
                      {creative.duration}
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      {creative.resolution} | {creative.fileSize}
                    </div>
                    <Badge variant="default" className="bg-green-100 text-green-700 border-green-200 text-xs">
                      {creative.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}