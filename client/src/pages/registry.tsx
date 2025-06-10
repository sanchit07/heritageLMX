import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Bell, User, Search, Plus, ChevronLeft, ChevronRight, Filter, Settings } from "lucide-react";
import type { Billboard } from "@shared/schema";

const ITEMS_PER_PAGE = 20;

// Define column configurations for different inventory types
const getColumnConfig = (inventoryType: string) => {
  const baseColumns = [
    { key: "select", label: "", width: "w-12" },
    { key: "name", label: "Display Name", width: "w-64" },
    { key: "referenceId", label: "Reference ID", width: "w-48" },
    { key: "size", label: "Size", width: "w-24" }
  ];

  const typeSpecificColumns: Record<string, any[]> = {
    Digital: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "resolution", label: "Resolution", width: "w-32" },
      { key: "digitalPrice", label: "Digital Price", width: "w-32" },
      { key: "weeklyPrice", label: "Weekly", width: "w-32" },
      { key: "monthly4Price", label: "Monthly", width: "w-32" }
    ],
    Classic: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "illumination", label: "Illumination", width: "w-32" },
      { key: "staticPrice", label: "Static Price", width: "w-32" },
      { key: "weeklyPrice", label: "Weekly", width: "w-32" },
      { key: "monthly4Price", label: "Monthly", width: "w-32" }
    ],
    Transit: [
      { key: "routeInfo", label: "Route Info", width: "w-48" },
      { key: "illumination", label: "Illumination", width: "w-32" },
      { key: "staticPrice", label: "Price", width: "w-32" },
      { key: "weeklyPrice", label: "Weekly", width: "w-32" },
      { key: "monthly4Price", label: "Monthly", width: "w-32" }
    ],
    Retail: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "storeCategory", label: "Store Category", width: "w-32" },
      { key: "digitalPrice", label: "Digital Price", width: "w-32" },
      { key: "weeklyPrice", label: "Weekly", width: "w-32" },
      { key: "monthly4Price", label: "Monthly", width: "w-32" }
    ],
    Audio: [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "audioFormat", label: "Audio Format", width: "w-32" },
      { key: "weeklyPrice", label: "Weekly", width: "w-32" },
      { key: "monthly4Price", label: "Monthly", width: "w-32" },
      { key: "yearlyPrice", label: "Yearly", width: "w-32" }
    ],
    "Street Furniture": [
      { key: "venueType", label: "Venue Type", width: "w-32" },
      { key: "furnitureType", label: "Furniture Type", width: "w-32" },
      { key: "digitalPrice", label: "Digital Price", width: "w-32" },
      { key: "weeklyPrice", label: "Weekly", width: "w-32" },
      { key: "monthly4Price", label: "Monthly", width: "w-32" }
    ]
  };

  const actionColumn = { key: "actions", label: "Actions", width: "w-24" };
  
  return [...baseColumns, ...(typeSpecificColumns[inventoryType] || typeSpecificColumns.Digital), actionColumn];
};

export default function RegistryPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState("displayName");
  const [selectedInventoryType, setSelectedInventoryType] = useState("Digital");
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  const { data: billboards = [], isLoading } = useQuery<Billboard[]>({
    queryKey: ["/api/billboards"],
  });

  // Filter billboards by inventory type and search term
  const filteredBillboards = billboards.filter(billboard => {
    const matchesType = billboard.inventoryType === selectedInventoryType;
    let matchesSearch = true;
    
    if (searchTerm) {
      if (searchBy === "displayName") {
        matchesSearch = billboard.name.toLowerCase().includes(searchTerm.toLowerCase());
      } else if (searchBy === "referenceId") {
        matchesSearch = billboard.referenceId.toLowerCase().includes(searchTerm.toLowerCase());
      }
    }
    
    return matchesType && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredBillboards.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedBillboards = filteredBillboards.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Get inventory type counts
  const inventoryTypeCounts = billboards.reduce((acc, billboard) => {
    acc[billboard.inventoryType] = (acc[billboard.inventoryType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const inventoryTypes = ["Digital", "Classic", "Transit", "Retail", "Audio", "Street Furniture"];
  
  const columns = getColumnConfig(selectedInventoryType);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(paginatedBillboards.map(b => b.id));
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

  const getCellValue = (billboard: Billboard, columnKey: string) => {
    switch (columnKey) {
      case "name":
        return (
          <div className="flex items-center space-x-3">
            <img
              src={billboard.imageUrl}
              alt={billboard.name}
              className="w-16 h-12 rounded object-cover"
            />
            <div>
              <div className="font-medium text-gray-900">{billboard.name}</div>
              <div className="text-sm text-gray-500">{billboard.location}</div>
            </div>
          </div>
        );
      case "referenceId":
        return <span className="text-sm font-mono text-gray-900">{billboard.referenceId}</span>;
      case "size":
        return <span className="text-sm font-medium">{billboard.size}</span>;
      case "venueType":
        return <span className="text-sm text-gray-600">{billboard.venueType || "N/A"}</span>;
      case "resolution":
        return <span className="text-sm text-gray-600">{billboard.resolution || "N/A"}</span>;
      case "illumination":
        return <span className="text-sm text-gray-600">{billboard.illumination || "N/A"}</span>;
      case "routeInfo":
        return <span className="text-sm text-gray-600">{billboard.routeInfo || "N/A"}</span>;
      case "storeCategory":
        return <span className="text-sm text-gray-600">{billboard.storeCategory || "N/A"}</span>;
      case "audioFormat":
        return <span className="text-sm text-gray-600">{billboard.audioFormat || "N/A"}</span>;
      case "furnitureType":
        return <span className="text-sm text-gray-600">{billboard.furnitureType || "N/A"}</span>;
      case "digitalPrice":
        return (
          <div className="text-sm">
            <div className="font-medium">{billboard.digitalPrice || "N/A"}</div>
            <div className="text-gray-500">Per Day</div>
          </div>
        );
      case "staticPrice":
        return (
          <div className="text-sm">
            <div className="font-medium">{billboard.staticPrice || "N/A"}</div>
            <div className="text-gray-500">Per Day</div>
          </div>
        );
      case "weeklyPrice":
        return <span className="text-sm font-medium">{billboard.weeklyPrice}</span>;
      case "monthly4Price":
        return <span className="text-sm font-medium">{billboard.monthly4Price}</span>;
      case "yearlyPrice":
        return <span className="text-sm font-medium">{billboard.yearlyPrice}</span>;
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
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <Filter className="w-4 h-4" />
                  <span>Filter</span>
                </Button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-48">
                  <div className="flex items-center space-x-2">
                    <Settings className="w-4 h-4" />
                    <SelectValue placeholder="Modify Table Header" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="show-all">Show All Columns</SelectItem>
                  <SelectItem value="hide-venue">Hide Venue Type</SelectItem>
                  <SelectItem value="hide-resolution">Hide Resolution</SelectItem>
                  <SelectItem value="hide-prices">Hide Price Columns</SelectItem>
                  <SelectItem value="custom">Custom Selection</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">Export</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                ADD BILLBOARD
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
                            checked={selectedItems.length === paginatedBillboards.length && paginatedBillboards.length > 0}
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
                        Loading billboards...
                      </td>
                    </tr>
                  ) : paginatedBillboards.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length} className="py-8 text-center text-gray-500">
                        No {selectedInventoryType.toLowerCase()} inventory found
                      </td>
                    </tr>
                  ) : (
                    paginatedBillboards.map((billboard) => (
                      <tr key={billboard.id} className="border-b border-gray-100 hover:bg-gray-50">
                        {columns.map((column) => (
                          <td key={column.key} className={`py-4 ${column.width}`}>
                            {column.key === "select" ? (
                              <Checkbox
                                checked={selectedItems.includes(billboard.id)}
                                onCheckedChange={(checked) => handleSelectItem(billboard.id, checked as boolean)}
                              />
                            ) : (
                              getCellValue(billboard, column.key)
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
                Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredBillboards.length)} of {filteredBillboards.length} {selectedInventoryType.toLowerCase()} billboards
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="text-sm text-gray-500 mr-4">
                  Current Page: {currentPage} of {totalPages} billboards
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
    </div>
  );
}