import { useState } from "react";
import { MoreVertical } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Campaign } from "@shared/schema";

interface CampaignsTableProps {
  campaigns: Campaign[];
  isLoading: boolean;
}

export function CampaignsTable({ campaigns, isLoading }: CampaignsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="w-full h-12" />
        ))}
      </div>
    );
  }

  const handleAction = (action: string, campaign: Campaign) => {
    console.log(`${action} action for campaign:`, campaign.name);
    // Handle actions here
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-text-secondary font-medium">Campaign Name</TableHead>
            <TableHead className="text-text-secondary font-medium">Deal Type</TableHead>
            <TableHead className="text-text-secondary font-medium">Agency</TableHead>
            <TableHead className="text-text-secondary font-medium">Inventories</TableHead>
            <TableHead className="text-text-secondary font-medium">Client</TableHead>
            <TableHead className="text-text-secondary font-medium">Booking Source</TableHead>
            <TableHead className="text-text-secondary font-medium">Start Date</TableHead>
            <TableHead className="text-text-secondary font-medium">End Date</TableHead>
            <TableHead className="text-text-secondary font-medium">Created by</TableHead>
            <TableHead className="text-text-secondary font-medium">Created Date</TableHead>
            <TableHead className="text-text-secondary font-medium">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <TableRow key={campaign.id} className="hover:bg-gray-50">
              <TableCell className="text-text-primary">{campaign.name}</TableCell>
              <TableCell className="text-text-primary">{campaign.dealType}</TableCell>
              <TableCell className="text-text-primary">{campaign.agency}</TableCell>
              <TableCell>
                <span className="text-red-600">{campaign.inventories} inventories</span>
              </TableCell>
              <TableCell className="text-text-primary">{campaign.client}</TableCell>
              <TableCell className="text-text-primary">{campaign.bookingSource}</TableCell>
              <TableCell className="text-text-primary">{campaign.startDate}</TableCell>
              <TableCell className="text-text-primary">{campaign.endDate}</TableCell>
              <TableCell className="text-text-primary">{campaign.createdBy}</TableCell>
              <TableCell className="text-text-primary">{campaign.createdDate}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="w-8 h-8 p-0 hover:bg-gray-100"
                    >
                      <MoreVertical className="w-4 h-4 text-text-secondary" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem 
                      onClick={() => handleAction("view-details", campaign)}
                      className="text-text-primary cursor-pointer"
                    >
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleAction("archive", campaign)}
                      className="text-text-primary cursor-pointer"
                    >
                      Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleAction("delete", campaign)}
                      className="text-red-600 cursor-pointer"
                    >
                      Delete
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleAction("deal-history", campaign)}
                      className="text-text-primary cursor-pointer"
                    >
                      Deal History
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleAction("technical-support", campaign)}
                      className="text-text-primary cursor-pointer"
                    >
                      Technical Support
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleAction("invoice", campaign)}
                      className="text-text-primary cursor-pointer"
                    >
                      Invoice
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleAction("custom-fees", campaign)}
                      className="text-lmx-blue cursor-pointer"
                    >
                      Custom Fees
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
