import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  Search,
  Filter,
  Grid3X3,
  List,
  Upload,
  Play,
  Image as ImageIcon,
  Video,
  FileText
} from "lucide-react";

// Mock Content Suite data - creative assets available for assignment
const mockContentSuiteCreatives = [
  {
    id: "cs-001",
    name: "Summer Brand Campaign 2024",
    type: "video",
    duration: "30s",
    resolution: "1920x1080",
    fileSize: "12.5 MB",
    format: "MP4",
    thumbnail: "/api/placeholder/200/150",
    uploadedBy: "Sarah Johnson",
    uploadDate: "Dec 10, 2024",
    tags: ["summer", "brand", "outdoor", "lifestyle"]
  },
  {
    id: "cs-002", 
    name: "Product Launch Static",
    type: "image",
    duration: "15s",
    resolution: "1080x1920",
    fileSize: "2.3 MB",
    format: "JPG",
    thumbnail: "/api/placeholder/200/150",
    uploadedBy: "Mike Chen",
    uploadDate: "Dec 12, 2024",
    tags: ["product", "launch", "static", "vertical"]
  },
  {
    id: "cs-003",
    name: "Holiday Promo Animation",
    type: "video",
    duration: "45s", 
    resolution: "1920x1080",
    fileSize: "18.7 MB",
    format: "MP4",
    thumbnail: "/api/placeholder/200/150",
    uploadedBy: "Emily Davis",
    uploadDate: "Dec 15, 2024",
    tags: ["holiday", "promo", "animation", "festive"]
  },
  {
    id: "cs-004",
    name: "Brand Logo Static",
    type: "image",
    duration: "10s",
    resolution: "1920x1080", 
    fileSize: "1.8 MB",
    format: "PNG",
    thumbnail: "/api/placeholder/200/150",
    uploadedBy: "Alex Rodriguez",
    uploadDate: "Dec 18, 2024",
    tags: ["logo", "brand", "static", "horizontal"]
  },
  {
    id: "cs-005",
    name: "Event Countdown Timer",
    type: "video",
    duration: "60s",
    resolution: "1080x1920",
    fileSize: "22.1 MB",
    format: "MP4", 
    thumbnail: "/api/placeholder/200/150",
    uploadedBy: "David Kim",
    uploadDate: "Dec 20, 2024",
    tags: ["event", "countdown", "timer", "vertical"]
  },
  {
    id: "cs-006",
    name: "Corporate Presentation",
    type: "document",
    duration: "120s",
    resolution: "1920x1080",
    fileSize: "5.4 MB",
    format: "PDF",
    thumbnail: "/api/placeholder/200/150",
    uploadedBy: "Jennifer Liu",
    uploadDate: "Dec 22, 2024",
    tags: ["corporate", "presentation", "business", "slides"]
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

export default function AssignCreativePage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCreatives, setSelectedCreatives] = useState<string[]>([]);

  const campaignId = params.id;
  const campaignName = "Alloy Display 360";

  const filteredCreatives = mockContentSuiteCreatives.filter(creative =>
    creative.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creative.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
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

  const handleAssignSelected = () => {
    // Handle assignment logic
    console.log("Assigning creatives:", selectedCreatives);
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Assign Creatives</h1>
              <p className="text-sm text-gray-600">{campaignName}</p>
            </div>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Save Assignments
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Content Suite Panel */}
        <div className="w-2/3 bg-white border-r border-gray-200 flex flex-col">
          {/* Content Suite Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Content Suite</h2>
                <p className="text-sm text-gray-600">Drag creatives to assign them to this campaign</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input 
                  placeholder="Search creatives by name or tags..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Upload New
              </Button>
            </div>
          </div>

          {/* Creative Grid/List */}
          <div className="flex-1 overflow-auto p-6">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-4 gap-4">
                {filteredCreatives.map((creative) => (
                  <div
                    key={creative.id}
                    draggable
                    onDragStart={() => handleDragStart(creative.id)}
                    onDragEnd={handleDragEnd}
                    className={`bg-white rounded-lg border border-gray-200 p-3 cursor-move hover:shadow-md transition-shadow ${
                      assignedCreatives.includes(creative.id) ? "opacity-50" : ""
                    } ${draggedCreative === creative.id ? "opacity-50 scale-95" : ""}`}
                  >
                    {/* Thumbnail */}
                    <div className="aspect-video bg-gray-100 rounded-md mb-3 flex items-center justify-center relative overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                        {getCreativeIcon(creative.type)}
                      </div>
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary" className={`text-xs ${getTypeColor(creative.type)}`}>
                          {creative.format}
                        </Badge>
                      </div>
                      {creative.type === "video" && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-8 h-8 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                            <Play className="w-4 h-4 text-white ml-0.5" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Creative Info */}
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 mb-1 line-clamp-2">
                        {creative.name}
                      </h4>
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                        <span>{creative.duration}</span>
                        <span>{creative.fileSize}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {creative.resolution}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {creative.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs px-1 py-0">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredCreatives.map((creative) => (
                  <div
                    key={creative.id}
                    draggable
                    onDragStart={() => handleDragStart(creative.id)}
                    onDragEnd={handleDragEnd}
                    className={`bg-white rounded-lg border border-gray-200 p-4 cursor-move hover:shadow-sm transition-shadow flex items-center gap-4 ${
                      assignedCreatives.includes(creative.id) ? "opacity-50" : ""
                    } ${draggedCreative === creative.id ? "opacity-50 scale-95" : ""}`}
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-12 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                      {getCreativeIcon(creative.type)}
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm text-gray-900">{creative.name}</h4>
                        <Badge variant="secondary" className={`text-xs ${getTypeColor(creative.type)}`}>
                          {creative.format}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{creative.duration}</span>
                        <span>{creative.resolution}</span>
                        <span>{creative.fileSize}</span>
                        <span>by {creative.uploadedBy}</span>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {creative.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Assignment Drop Zone */}
        <div className="w-1/3 bg-gray-50 flex flex-col">
          <div className="px-6 py-4 bg-white border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Assigned Creatives</h3>
            <p className="text-sm text-gray-600">Drop creatives here to assign them</p>
          </div>

          <div
            className="flex-1 p-6"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {assignedCreatives.length === 0 ? (
              <div className="h-full border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-gray-400" />
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">No creatives assigned</h4>
                <p className="text-sm text-gray-600">
                  Drag and drop creatives from the Content Suite to assign them to this campaign
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignedCreatives.map((creativeId) => {
                  const creative = mockContentSuiteCreatives.find(c => c.id === creativeId);
                  if (!creative) return null;

                  return (
                    <div key={creative.id} className="bg-white rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                          {getCreativeIcon(creative.type)}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-sm text-gray-900 mb-1">{creative.name}</h5>
                          <div className="text-xs text-gray-500">
                            {creative.duration} • {creative.resolution}
                          </div>
                        </div>
                        <Badge variant="secondary" className={`text-xs ${getTypeColor(creative.type)}`}>
                          {creative.format}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}