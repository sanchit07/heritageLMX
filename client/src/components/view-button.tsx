import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Eye, Map, Calendar } from "lucide-react";

export interface Inventory {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  type: string;
  cpm: number;
  mediaOwner?: string;
  format?: string;
  venueType?: string;
  status?: 'available' | 'booked' | 'hold' | 'maintenance' | 'pending' | 'unavailable';
}

interface ViewButtonProps {
  inventories?: Inventory[];
  selectedInventories?: Inventory[];
  onInventorySelect?: (inventory: Inventory) => void;
  onInventoryToggle?: (inventory: Inventory) => void;
  className?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
}

export function ViewButton({
  inventories = [],
  selectedInventories = [],
  onInventorySelect,
  onInventoryToggle,
  className = "",
  variant = "outline",
  size = "sm"
}: ViewButtonProps) {
  const [mapViewOpen, setMapViewOpen] = useState(false);
  const [availabilityViewOpen, setAvailabilityViewOpen] = useState(false);

  const openMapView = () => {
    // Option 1: Open in new window for standalone use
    const params = new URLSearchParams({
      inventories: inventories.map(i => i.id).join(",")
    });
    window.open(`/map-view?${params.toString()}`, "_blank");
  };

  const openAvailabilityView = () => {
    // Option 1: Open in new window for standalone use  
    const params = new URLSearchParams({
      inventories: inventories.map(i => i.id).join(",")
    });
    window.open(`/availability-view?${params.toString()}`, "_blank");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <Eye className="h-4 w-4 mr-2" />
          View
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={openMapView}>
          <Map className="h-4 w-4 mr-2" />
          Map View
        </DropdownMenuItem>
        <DropdownMenuItem onClick={openAvailabilityView}>
          <Calendar className="h-4 w-4 mr-2" />
          Availability
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}