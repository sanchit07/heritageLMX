import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Eye, Map, Calendar } from "lucide-react";
import { useLocation } from "wouter";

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
  const [, setLocation] = useLocation();

  const openMapView = () => {
    const params = new URLSearchParams({
      inventories: inventories.map(i => i.id).join(",")
    });
    setLocation(`/map-view?${params.toString()}`);
  };

  const openAvailabilityView = () => {
    const params = new URLSearchParams({
      inventories: inventories.map(i => i.id).join(",")
    });
    setLocation(`/availability-view?${params.toString()}`);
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