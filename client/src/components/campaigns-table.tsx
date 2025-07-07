import { useState } from "react";
import { useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  ChevronDown,
  MessageSquare,
  RotateCcw,
  Shield,
  CheckCircle,
  X,
  RefreshCw,
  FolderOpen,
  FileText,
  Camera,
  Receipt,
  Archive,
  Trash2
} from "lucide-react";
import type { Campaign } from "@shared/schema";

interface CampaignsTableProps {
  campaigns: Campaign[];
  isLoading: boolean;
}

export function CampaignsTable({ campaigns, isLoading }: CampaignsTableProps) {
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="w-full h-12" />
        ))}
      </div>
    );
  }

  const handleReview = (campaign: Campaign) => {
    setLocation(`/campaigns/review/${campaign.id}`);
  };

  const handleAction = (campaign: Campaign, action: string) => {
    switch (action) {
      case 'review':
        setLocation(`/campaigns/review/${campaign.id}`);
        break;
      case 'optimise':
        setLocation('/optimise/schedule-based');
        break;
      case 'reopen':
        setLocation('/deals/plan-campaign');
        break;
      case 'creatives':
        setLocation(`/campaigns/creatives/${campaign.id}`);
        break;
      case 'delivery-summary':
        setLocation(`/campaigns/delivery-summary/${campaign.id}`);
        break;
      case 'proof-of-play':
        setLocation(`/campaigns/proof-of-play/${campaign.id}`);
        break;
      // Add other actions as needed
      default:
        console.log(`Action ${action} not implemented for campaign ${campaign.id}`);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="text-gray-600 font-medium px-4 py-3">Campaign Name</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Deal Type</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Type</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Inventories</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Client</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Booking Source</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Start Date</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">End Date</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Created by</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Created Date</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign, index) => (
            <TableRow key={campaign.id} className="hover:bg-gray-50 border-b">
              <TableCell className="text-mw-blue font-medium px-4 py-3">{campaign.name}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.dealType}</TableCell>
              <TableCell className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  campaign.isRoadblock 
                    ? 'bg-orange-100 text-orange-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {campaign.isRoadblock ? '🚧 Roadblock' : 'Standard'}
                </span>
              </TableCell>
              <TableCell className="px-4 py-3">
                <span className="text-mw-red font-medium">{campaign.inventories} inventories</span>
              </TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.client}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.bookingSource}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.startDate}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.endDate}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.createdBy}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.createdDate}</TableCell>
              <TableCell className="px-4 py-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      className="bg-mw-blue hover:bg-blue-600 text-white px-4 py-1 text-sm flex items-center gap-1"
                      size="sm"
                    >
                      Review
                      <ChevronDown className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {/* Default Review Action */}
                    <DropdownMenuItem onClick={() => handleAction(campaign, 'review')}>
                      <FileText className="w-4 h-4 mr-2" />
                      Review
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    {/* Primary Actions */}
                    <DropdownMenuItem onClick={() => handleAction(campaign, 'optimise')}>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Optimise
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(campaign, 'reopen')}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reopen
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Shield className="w-4 h-4 mr-2" />
                      Reserve
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Book
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <X className="w-4 h-4 mr-2" />
                      Reject
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    {/* Secondary Actions */}
                    <DropdownMenuItem>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Deal History
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(campaign, 'creatives')}>
                      <FolderOpen className="w-4 h-4 mr-2" />
                      Creatives
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(campaign, 'delivery-summary')}>
                      <FileText className="w-4 h-4 mr-2" />
                      Delivery Summary
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAction(campaign, 'proof-of-play')}>
                      <Camera className="w-4 h-4 mr-2" />
                      Proof of Play
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Receipt className="w-4 h-4 mr-2" />
                      Invoice
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem>
                      <Archive className="w-4 h-4 mr-2" />
                      Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
