import { useState } from "react";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Plus, 
  Search,
  Edit,
  ArrowLeft
} from "lucide-react";

// Mock data for assigned creatives matching the screenshot
const mockAssignedCreatives = [
  {
    fileName: "p_48107204.png",
    creativeId: "6852b8d7d4d127242541c8b4",
    status: "Approved (2/2)" as const,
    rule: "Default",
    duration: 0,
    resolution: "576x960",
    adPlay: 0,
    startTime: "Jun 17, 2025 12:00 am",
    endTime: "Sep 1, 2025 11:59 PM"
  },
  {
    fileName: "summer_campaign_video.mp4",
    creativeId: "7863c9e8e5e238353652d9c5",
    status: "Pending (1/3)" as const,
    rule: "Priority",
    duration: 30,
    resolution: "1920x1080",
    adPlay: 1500,
    startTime: "Jun 20, 2025 06:00 am",
    endTime: "Aug 15, 2025 10:00 PM"
  },
  {
    fileName: "brand_banner.jpg",
    creativeId: "9974d0f9f6f349464763e0d6",
    status: "Rejected (0/1)" as const,
    rule: "Conditional",
    duration: 15,
    resolution: "1080x1920",
    adPlay: 800,
    startTime: "Jun 18, 2025 08:00 am",
    endTime: "Jul 30, 2025 09:30 PM"
  },
  {
    fileName: "holiday_promo.mp4",
    creativeId: "1085e1g0g7g450575874f1e7",
    status: "Approved (3/3)" as const,
    rule: "Default",
    duration: 45,
    resolution: "1920x1080",
    adPlay: 3200,
    startTime: "Jun 21, 2025 07:30 am",
    endTime: "Dec 31, 2025 11:59 PM"
  }
];

export default function CreativesPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCreatives = mockAssignedCreatives.filter(creative =>
    creative.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    creative.creativeId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditCreative = (creativeId: string) => {
    // Navigate to edit creative page (to be implemented)
    console.log("Edit creative:", creativeId);
  };

  const handleAssignCreative = () => {
    // Navigate to assign creative page (to be implemented)
    console.log("Assign new creative");
  };

  const getStatusBadgeVariant = (status: string) => {
    if (status.includes("Approved")) return "default";
    if (status.includes("Pending")) return "secondary";
    if (status.includes("Rejected")) return "destructive";
    return "secondary";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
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
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Alloy Display 360</h1>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-200 px-6">
          <div className="flex space-x-8">
            <button className="py-3 px-1 text-sm font-medium text-gray-500 border-b-2 border-transparent hover:text-gray-700">
              Details
            </button>
            <button className="py-3 px-1 text-sm font-medium text-blue-600 border-b-2 border-blue-600">
              Creatives
            </button>
            <button className="py-3 px-1 text-sm font-medium text-gray-500 border-b-2 border-transparent hover:text-gray-700">
              Reports
            </button>
            <button className="py-3 px-1 text-sm font-medium text-gray-500 border-b-2 border-transparent hover:text-gray-700">
              Troubleshoot
            </button>
          </div>
        </div>

        {/* Search and Assign Button */}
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
          <Button 
            onClick={handleAssignCreative}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Assign Creative
          </Button>
        </div>

        {/* Creatives Table */}
        <div className="flex-1 overflow-auto bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-medium text-gray-900">FILE NAME</TableHead>
                <TableHead className="font-medium text-gray-900">CREATIVE ID</TableHead>
                <TableHead className="font-medium text-gray-900">STATUS</TableHead>
                <TableHead className="font-medium text-gray-900">RULE</TableHead>
                <TableHead className="font-medium text-gray-900">DURATION</TableHead>
                <TableHead className="font-medium text-gray-900">RESOLUTION</TableHead>
                <TableHead className="font-medium text-gray-900">AD PLAY</TableHead>
                <TableHead className="font-medium text-gray-900">START TIME</TableHead>
                <TableHead className="font-medium text-gray-900">END TIME</TableHead>
                <TableHead className="font-medium text-gray-900"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCreatives.map((creative) => (
                <TableRow key={creative.creativeId} className="hover:bg-gray-50">
                  <TableCell className="font-medium text-blue-600">{creative.fileName}</TableCell>
                  <TableCell className="text-gray-900">{creative.creativeId}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(creative.status)}>
                      {creative.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-900">{creative.rule}</TableCell>
                  <TableCell className="text-gray-900">{creative.duration}</TableCell>
                  <TableCell className="text-gray-900">{creative.resolution}</TableCell>
                  <TableCell className="text-gray-900">{creative.adPlay}</TableCell>
                  <TableCell className="text-gray-900">{creative.startTime}</TableCell>
                  <TableCell className="text-gray-900">{creative.endTime}</TableCell>
                  <TableCell>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditCreative(creative.creativeId)}
                      className="flex items-center gap-2"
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
            <div className="p-12 text-center">
              <div className="text-gray-500 mb-4">No creatives found</div>
              <Button 
                onClick={handleAssignCreative}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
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