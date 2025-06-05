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

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="text-gray-600 font-medium px-4 py-3">Campaign Name</TableHead>
            <TableHead className="text-gray-600 font-medium px-4 py-3">Deal Type</TableHead>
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
                <span className="text-mw-red font-medium">{campaign.inventories} inventories</span>
              </TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.client}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.bookingSource}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.startDate}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.endDate}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.createdBy}</TableCell>
              <TableCell className="text-gray-700 px-4 py-3">{campaign.createdDate}</TableCell>
              <TableCell className="px-4 py-3">
                <Button 
                  onClick={() => handleReview(campaign)}
                  className="bg-mw-blue hover:bg-blue-600 text-white px-4 py-1 text-sm"
                  size="sm"
                >
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
