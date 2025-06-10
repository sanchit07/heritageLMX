import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Bell, User, Search, Plus, ChevronLeft, ChevronRight, Filter, Settings, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AddInventoryForm } from "@/components/add-inventory-form-simple";
import type { Billboard } from "@shared/schema";

const ITEMS_PER_PAGE = 20;

// Define all available columns for each inventory type
const getAvailableColumns = (inventoryType: string) => {
  const baseColumns = [
    "Board Name", "Reference ID", "Size"
  ];

  const typeSpecificColumns: Record<string, string[]> = {
    Classic: [
      "Venue Type", "Illumination", "Format", "CPM Rate",
      "Route Info", "Furniture Type", "Store Category", "Audio Format",
      "State", "City", "Material Type", "Installation Type",
      "Visibility", "Traffic Count", "Lead Time (Days)", "Available Days",
      "Monthly Rate", "3 Months Rate (%)", "6 Months Rate (%)", "12 Months Rate (%)"
    ],
    Digital: [
      "Venue Type", "Resolution", "Format", "CPM Rate",
      "Route Info", "Furniture Type", "Store Category", "Audio Format",
      "State", "City", "No. Of Panel", "No. Of Screens",
      "Player Software", "Screen Start Time", "Screen End Time", "Lead Time (Days)",
      "Spot Duration", "Spots per Hour", "No. of Clients / Loop", "Loop Duration (sec)",
      "Maximum Spots per day", "Minimum Spots per day", "Mode of Operation",
      "Spots for sale", "Programmatic Enabled", "Available Days", "Exposure",
      "Monthly Rate", "3 Months Rate (%)", "6 Months Rate (%)", "12 Months Rate (%)", "Spots"
    ],
    Network: [
      "Venue Type", "Resolution", "Illumination", "Format", "CPM Rate",
      "Route Info", "Furniture Type", "Store Category", "Audio Format",
      "State", "City", "Frequency", "Operating Hours",
      "Audience Demographics", "Lead Time (Days)", "Available Days",
      "Monthly Rate", "3 Months Rate (%)", "6 Months Rate (%)", "12 Months Rate (%)"
    ]
  };

  return [...baseColumns, ...(typeSpecificColumns[inventoryType] || typeSpecificColumns.Digital)];
};

// Define column configurations for different inventory types
const getColumnConfig = (inventoryType: string) => {
  const baseColumns = [
    { key: "select", label: "", width: "w-12" },
    { key: "name", label: "Display Name", width: "w-64" },
    { key: "referenceId", label: "Reference ID", width: "w-48" },
    { key: "size", label: "Size", width: "w-24" }
  ];

  const typeSpecificColumns: Record<string, any[]> = {
    Classic: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "illumination", label: "Illumination", width: "w-32" },
      { key: "format", label: "Format", width: "w-32" },
      { key: "cpmRate", label: "CPM Rate", width: "w-32" }
    ],
    Digital: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "resolution", label: "Resolution", width: "w-32" },
      { key: "format", label: "Format", width: "w-32" },
      { key: "cpmRate", label: "CPM Rate", width: "w-32" }
    ],
    Network: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "resolution", label: "Resolution", width: "w-32" },
      { key: "illumination", label: "Illumination", width: "w-32" },
      { key: "format", label: "Format", width: "w-32" },
      { key: "cpmRate", label: "CPM Rate", width: "w-32" }
    ]
  };

  const actionColumn = { key: "actions", label: "Actions", width: "w-24" };
  
  return [...baseColumns, ...(typeSpecificColumns[inventoryType] || typeSpecificColumns["Digital"]), actionColumn];
};

export default function RegistryPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState("displayName");
  const [selectedInventoryType, setSelectedInventoryType] = useState("Digital");
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [addInventoryOpen, setAddInventoryOpen] = useState(false);
  const [selectedTypeForAdd, setSelectedTypeForAdd] = useState<string>("");
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Filter states based on the attached interface
  const [filters, setFilters] = useState({
    location: "",
    states: [] as string[],
    status: [] as string[],
    orientation: [] as string[],
    exposedToPlatform: [] as string[],
    venueTypes: [] as string[],
    categories: [] as string[],
    companies: [] as string[],
    tags: [] as string[],
    subcategories: [] as string[] // Billboard, Transit, Street Furniture, etc.
  });

  const { data: inventories = [], isLoading } = useQuery<Billboard[]>({
    queryKey: ["/api/billboards"],
  });

  // Filter inventories by inventory type and search term
  const filteredInventories = inventories.filter(inventory => {
    // Check main category (Classic, Digital, Network)
    const matchesMainType = inventory.inventoryType.startsWith(selectedInventoryType);
    
    // Check subcategory filter
    let matchesSubcategory = true;
    if (filters.subcategories.length > 0) {
      matchesSubcategory = filters.subcategories.some(sub => 
        inventory.inventoryType.includes(sub)
      );
    }
    
    let matchesSearch = true;
    if (searchTerm) {
      if (searchBy === "displayName") {
        matchesSearch = inventory.name.toLowerCase().includes(searchTerm.toLowerCase());
      } else if (searchBy === "referenceId") {
        matchesSearch = inventory.referenceId.toLowerCase().includes(searchTerm.toLowerCase());
      }
    }
    
    return matchesMainType && matchesSubcategory && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredInventories.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedInventories = filteredInventories.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Get inventory type counts
  const inventoryTypeCounts = inventories.reduce((acc, inventory) => {
    acc[inventory.inventoryType] = (acc[inventory.inventoryType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const inventoryTypes = ["Classic", "Digital", "Network"];
  
  const columns = getColumnConfig(selectedInventoryType);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(paginatedInventories.map(i => i.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => [...prev, id]);
    } else {
      setSelectedItems(prev => prev.filter(item => item !== id));
    }
  };

  const getCellValue = (inventory: Billboard, columnKey: string) => {
    switch (columnKey) {
      case "name":
        return (
          <div className="flex items-center space-x-3">
            <img
              src={inventory.imageUrl}
              alt={inventory.name}
              className="w-16 h-12 rounded object-cover"
            />
            <div>
              <div className="font-medium text-gray-900">{inventory.name}</div>
              <div className="text-sm text-gray-500">{inventory.location}</div>
            </div>
          </div>
        );
      case "referenceId":
        return <span className="text-sm font-mono text-gray-900">{inventory.referenceId}</span>;
      case "size":
        return <span className="text-sm font-medium">{inventory.size}</span>;
      case "venueType":
        return <span className="text-sm text-gray-600">{inventory.venueType || "N/A"}</span>;
      case "resolution":
        return <span className="text-sm text-gray-600">
          {inventory.resolution ? inventory.resolution.replace(/(\d+)\s*x\s*(\d+)/i, '$1 x $2') : "N/A"}
        </span>;
      case "illumination":
        return <span className="text-sm text-gray-600">{inventory.illumination || "N/A"}</span>;
      case "routeInfo":
        return <span className="text-sm text-gray-600">{inventory.routeInfo || "N/A"}</span>;
      case "storeCategory":
        return <span className="text-sm text-gray-600">{inventory.storeCategory || "N/A"}</span>;
      case "audioFormat":
        return <span className="text-sm text-gray-600">{inventory.audioFormat || "N/A"}</span>;
      case "furnitureType":
        return <span className="text-sm text-gray-600">{inventory.furnitureType || "N/A"}</span>;
      case "format":
        return <span className="text-sm text-gray-600">{inventory.format || "N/A"}</span>;
      case "cpmRate":
        return <span className="text-sm font-medium text-green-600">{inventory.cpmRate}</span>;
      case "actions":
        return (
          <Button 
            variant="outline" 
            size="sm"
            className="text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            Edit
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-mw-red text-xl font-semibold">MY BILLBOARDS</span>
            </div>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
              <div className="text-xs text-gray-500">Powered by Translate</div>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">1</div>
              </div>
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Inventory Type Tabs */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center space-x-2 mb-4">
            {inventoryTypes.map((type) => (
              <Badge
                key={type}
                variant={selectedInventoryType === type ? "default" : "outline"}
                className={`cursor-pointer px-3 py-1 ${
                  selectedInventoryType === type
                    ? "bg-red-500 text-white"
                    : "text-gray-600 border-gray-300 hover:border-red-300"
                }`}
                onClick={() => {
                  setSelectedInventoryType(type);
                  setCurrentPage(1);
                  setSelectedItems([]);
                }}
              >
                {type} ({inventoryTypeCounts[type] || 0})
              </Badge>
            ))}
          </div>

          {/* Search and Export Section */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">SEARCH BY</div>
              <Select value={searchBy} onValueChange={setSearchBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="displayName">Display Name</SelectItem>
                  <SelectItem value="referenceId">Reference Id</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder={`Search by ${searchBy === "displayName" ? "display name" : "reference ID (e.g., MW-NYC-45609)"}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
                    <DialogHeader>
                      <DialogTitle>Filter Sites</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="max-h-[75vh] pr-4">
                      <div className="grid grid-cols-2 gap-6">
                        {/* Location Filter */}
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium">Location</Label>
                            <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}>
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="UNITED STATES" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="united-states">United States</SelectItem>
                                <SelectItem value="canada">Canada</SelectItem>
                                <SelectItem value="uk">United Kingdom</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* State Filter */}
                          <div>
                            <Label className="text-sm font-medium">State</Label>
                            <Input 
                              placeholder="Search states..."
                              className="mt-1"
                            />
                            <ScrollArea className="h-40 mt-2 border rounded-md">
                              <div className="p-2 space-y-2">
                                {["California", "Florida", "Georgia", "Illinois", "Maryland", "Massachusetts", "Michigan"].map((state) => (
                                  <div key={state} className="flex items-center space-x-2">
                                    <Checkbox 
                                      id={state}
                                      checked={filters.states.includes(state)}
                                      onCheckedChange={(checked) => {
                                        if (checked) {
                                          setFilters(prev => ({ ...prev, states: [...prev.states, state] }));
                                        } else {
                                          setFilters(prev => ({ ...prev, states: prev.states.filter(s => s !== state) }));
                                        }
                                      }}
                                    />
                                    <Label htmlFor={state} className="text-sm">{state}</Label>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                          </div>

                          {/* Status Filter */}
                          <div>
                            <Label className="text-sm font-medium">Status</Label>
                            <div className="mt-2 space-y-2">
                              {["Available", "Unavailable"].map((status) => (
                                <div key={status} className="flex items-center space-x-2">
                                  <Checkbox 
                                    id={status}
                                    checked={filters.status.includes(status)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setFilters(prev => ({ ...prev, status: [...prev.status, status] }));
                                      } else {
                                        setFilters(prev => ({ ...prev, status: prev.status.filter(s => s !== status) }));
                                      }
                                    }}
                                  />
                                  <Label htmlFor={status} className="text-sm">{status}</Label>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Orientation Filter */}
                          <div>
                            <Label className="text-sm font-medium">Orientation</Label>
                            <div className="mt-2 space-y-2">
                              {["Landscape", "Portrait"].map((orientation) => (
                                <div key={orientation} className="flex items-center space-x-2">
                                  <Checkbox 
                                    id={orientation}
                                    checked={filters.orientation.includes(orientation)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setFilters(prev => ({ ...prev, orientation: [...prev.orientation, orientation] }));
                                      } else {
                                        setFilters(prev => ({ ...prev, orientation: prev.orientation.filter(o => o !== orientation) }));
                                      }
                                    }}
                                  />
                                  <Label htmlFor={orientation} className="text-sm">{orientation}</Label>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Exposed to Platform Filter */}
                          <div>
                            <Label className="text-sm font-medium">Exposed to Platform</Label>
                            <Input 
                              placeholder="Search exposure to platform..."
                              className="mt-1"
                            />
                            <ScrollArea className="h-32 mt-2 border rounded-md">
                              <div className="p-2 space-y-2">
                                {["ONLINE", "MAD", "MAX", "MEGASMART", "DOORSIX", "STACKADAPT", "THETRADEDESK"].map((platform) => (
                                  <div key={platform} className="flex items-center space-x-2">
                                    <Checkbox 
                                      id={platform}
                                      checked={filters.exposedToPlatform.includes(platform)}
                                      onCheckedChange={(checked) => {
                                        if (checked) {
                                          setFilters(prev => ({ ...prev, exposedToPlatform: [...prev.exposedToPlatform, platform] }));
                                        } else {
                                          setFilters(prev => ({ ...prev, exposedToPlatform: prev.exposedToPlatform.filter(p => p !== platform) }));
                                        }
                                      }}
                                    />
                                    <Label htmlFor={platform} className="text-sm">{platform}</Label>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                            <div className="mt-2">
                              <Checkbox id="programmatic-only" />
                              <Label htmlFor="programmatic-only" className="ml-2 text-sm">Show only Programmatic Enabled Sites</Label>
                            </div>
                          </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-4">
                          {/* Filter By Company */}
                          <div>
                            <Label className="text-sm font-medium">Filter By Company</Label>
                            <Input 
                              placeholder="Search company..."
                              className="mt-1"
                            />
                          </div>

                          {/* Select Tag */}
                          <div>
                            <Label className="text-sm font-medium">Select Tag</Label>
                            <Input 
                              placeholder="Search tag..."
                              className="mt-1"
                            />
                          </div>

                          {/* Subcategory Filter */}
                          <div>
                            <Label className="text-sm font-medium">Subcategory</Label>
                            <div className="mt-2 space-y-2">
                              {["Billboard", "Transit", "Street Furniture"].map((subcategory) => (
                                <div key={subcategory} className="flex items-center space-x-2">
                                  <Checkbox 
                                    id={subcategory}
                                    checked={filters.subcategories.includes(subcategory)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setFilters(prev => ({ ...prev, subcategories: [...prev.subcategories, subcategory] }));
                                      } else {
                                        setFilters(prev => ({ ...prev, subcategories: prev.subcategories.filter(s => s !== subcategory) }));
                                      }
                                    }}
                                  />
                                  <Label htmlFor={subcategory} className="text-sm">{subcategory}</Label>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Venue Type */}
                          <div>
                            <Label className="text-sm font-medium">Venue Type</Label>
                            <div className="mt-2 space-y-2">
                              {[
                                { category: "Parent", subcategory: "Retail" },
                                { category: "Point of Care" },
                                { category: "Entertainment" },
                                { category: "Health & Beauty" },
                                { category: "Transit" },
                                { category: "Office Buildings" },
                                { category: "Outdoor" },
                                { category: "Education" },
                                { category: "Residential" },
                                { category: "Government" },
                                { category: "Financial" }
                              ].map((venue, index) => (
                                <div key={index} className="space-y-1">
                                  <div className="flex items-center space-x-2">
                                    <Checkbox id={`venue-${index}`} />
                                    <Label htmlFor={`venue-${index}`} className="text-sm font-medium">{venue.category}</Label>
                                  </div>
                                  {venue.subcategory && (
                                    <div className="ml-6 space-y-1">
                                      <div className="text-sm text-blue-600 font-medium">Child</div>
                                      <div className="text-sm text-blue-600 font-medium">Grandchild</div>
                                      <div className="flex items-center space-x-2 mt-2">
                                        <Button variant="outline" size="sm" className="text-xs">
                                          Select All Subcategory
                                        </Button>
                                        <Button variant="outline" size="sm" className="text-xs">
                                          Select All Products
                                        </Button>
                                      </div>
                                      <div className="text-sm text-blue-600">Grandchild</div>
                                      <div className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded inline-block mr-2">
                                        Retail ✓
                                      </div>
                                      <div className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded inline-block">
                                        Gas Stations ✓
                                      </div>
                                      <div className="mt-2 text-sm font-medium">Added Items</div>
                                      <div className="space-y-1">
                                        <div className="text-sm">Pump</div>
                                        <div className="text-sm">Shop</div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <Separator className="my-6" />
                      
                      <div className="flex justify-between">
                        <Button variant="outline" onClick={() => setFilterOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={() => setFilterOpen(false)}>
                          Apply
                        </Button>
                      </div>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Modify Table Header</h4>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedColumns(getAvailableColumns(selectedInventoryType))}
                        >
                          Select All
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedColumns([])}
                        >
                          Clear All
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                      {getAvailableColumns(selectedInventoryType).map((column) => (
                        <div key={column} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`column-${column}`}
                            checked={selectedColumns.includes(column)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedColumns(prev => [...prev, column]);
                              } else {
                                setSelectedColumns(prev => prev.filter(col => col !== column));
                              }
                            }}
                          />
                          <label 
                            htmlFor={`column-${column}`} 
                            className="text-sm cursor-pointer"
                          >
                            {column}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Button variant="outline" size="sm">Export</Button>
              <Button 
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => setAddInventoryOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                ADD INVENTORY
              </Button>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="flex-1 overflow-auto bg-white">
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    {columns.map((column) => (
                      <th key={column.key} className={`pb-3 font-medium ${column.width}`}>
                        {column.key === "select" ? (
                          <Checkbox
                            checked={selectedItems.length === paginatedInventories.length && paginatedInventories.length > 0}
                            onCheckedChange={handleSelectAll}
                          />
                        ) : (
                          column.label
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={columns.length} className="py-8 text-center text-gray-500">
                        Loading inventories...
                      </td>
                    </tr>
                  ) : paginatedInventories.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length} className="py-8 text-center text-gray-500">
                        No {selectedInventoryType.toLowerCase()} inventory found
                      </td>
                    </tr>
                  ) : (
                    paginatedInventories.map((inventory) => (
                      <tr key={inventory.id} className="border-b border-gray-100 hover:bg-gray-50">
                        {columns.map((column) => (
                          <td key={column.key} className={`py-4 ${column.width}`}>
                            {column.key === "select" ? (
                              <Checkbox
                                checked={selectedItems.includes(inventory.id)}
                                onCheckedChange={(checked) => handleSelectItem(inventory.id, checked as boolean)}
                              />
                            ) : (
                              getCellValue(inventory, column.key)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredInventories.length)} of {filteredInventories.length} {selectedInventoryType.toLowerCase()} inventories
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="text-sm text-gray-500 mr-4">
                  Current Page: {currentPage} of {totalPages} pages
                </div>
                
                <div className="flex items-center space-x-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    First
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  {/* Page numbers */}
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                    if (pageNum > totalPages) return null;
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={currentPage === pageNum ? "bg-blue-600" : ""}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    Last
                  </Button>
                </div>
                
                <div className="text-sm text-gray-500 ml-4">
                  Go to page:
                </div>
                <Input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={currentPage}
                  onChange={(e) => {
                    const page = parseInt(e.target.value);
                    if (page >= 1 && page <= totalPages) {
                      setCurrentPage(page);
                    }
                  }}
                  className="w-16 h-8"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Inventory Type Selection Dialog */}
      <Dialog open={addInventoryOpen} onOpenChange={setAddInventoryOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Inventory Type</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6">
            {/* Classic Category */}
            <div className="border rounded-lg p-4 hover:border-blue-300 cursor-pointer transition-colors">
              <h3 className="font-semibold text-lg mb-3">Classic</h3>
              <div className="space-y-2">
                {["Billboard", "Transit", "Street Furniture"].map((subtype) => (
                  <Button
                    key={`Classic ${subtype}`}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      setSelectedTypeForAdd(`Classic ${subtype}`);
                      setAddInventoryOpen(false);
                      setShowAddForm(true);
                    }}
                  >
                    {subtype}
                  </Button>
                ))}
              </div>
            </div>

            {/* Digital Category */}
            <div className="border rounded-lg p-4 hover:border-blue-300 cursor-pointer transition-colors">
              <h3 className="font-semibold text-lg mb-3">Digital</h3>
              <div className="space-y-2">
                {["Billboard", "Transit", "Street Furniture"].map((subtype) => (
                  <Button
                    key={`Digital ${subtype}`}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      setSelectedTypeForAdd(`Digital ${subtype}`);
                      setAddInventoryOpen(false);
                      setShowAddForm(true);
                    }}
                  >
                    {subtype}
                  </Button>
                ))}
              </div>
            </div>

            {/* Network Category */}
            <div className="border rounded-lg p-4 hover:border-blue-300 cursor-pointer transition-colors">
              <h3 className="font-semibold text-lg mb-3">Network</h3>
              <div className="space-y-2">
                {["Audio", "Digital Network", "Programmatic"].map((subtype) => (
                  <Button
                    key={`Network ${subtype}`}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      setSelectedTypeForAdd(`Network ${subtype}`);
                      setAddInventoryOpen(false);
                      setShowAddForm(true);
                    }}
                  >
                    {subtype}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Inventory Form Dialog */}
      <AddInventoryForm
        open={showAddForm}
        onOpenChange={setShowAddForm}
        inventoryType={selectedTypeForAdd}
      />
    </div>
  );
}