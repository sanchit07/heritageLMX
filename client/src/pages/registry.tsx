import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Bell, User, Search, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import type { Billboard } from "@shared/schema";

const ITEMS_PER_PAGE = 20;

export default function RegistryPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchBy, setSearchBy] = useState("displayName");

  const { data: billboards = [], isLoading } = useQuery<Billboard[]>({
    queryKey: ["/api/billboards"],
  });

  // Filter billboards
  const filteredBillboards = billboards.filter(billboard => {
    let matchesSearch = true;
    if (searchTerm) {
      if (searchBy === "displayName") {
        matchesSearch = billboard.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       billboard.location.toLowerCase().includes(searchTerm.toLowerCase());
      } else if (searchBy === "referenceId") {
        matchesSearch = billboard.id.toString().includes(searchTerm);
      }
    }
    const matchesType = typeFilter === "all" || billboard.type.toLowerCase() === typeFilter.toLowerCase();
    return matchesSearch && matchesType;
  });

  // Pagination
  const totalPages = Math.ceil(filteredBillboards.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedBillboards = filteredBillboards.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const digitalCount = billboards.filter(b => b.type === "Digital").length;
  const staticCount = billboards.filter(b => b.type === "Static").length;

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

        {/* Filter Section */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            {/* Type Filter Badges */}
            <div className="flex items-center space-x-4">
              <Badge 
                variant={typeFilter === "digital" ? "default" : "outline"}
                className={`cursor-pointer ${typeFilter === "digital" ? "bg-red-500 text-white" : "text-red-500 border-red-200"}`}
                onClick={() => setTypeFilter(typeFilter === "digital" ? "all" : "digital")}
              >
                Digital ({digitalCount})
              </Badge>
              <Badge 
                variant={typeFilter === "static" ? "default" : "outline"}
                className={`cursor-pointer ${typeFilter === "static" ? "bg-blue-500 text-white" : "text-blue-500 border-blue-200"}`}
                onClick={() => setTypeFilter(typeFilter === "static" ? "all" : "static")}
              >
                Static ({staticCount})
              </Badge>
              <Badge variant="outline" className="text-gray-500 border-gray-200">
                Networks
              </Badge>
            </div>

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
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder={`Search by ${searchBy === "displayName" ? "display name" : "reference ID"}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="digital">Digital</SelectItem>
                  <SelectItem value="static">Static</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-4">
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
                    <th className="pb-3 font-medium">Display Name</th>
                    <th className="pb-3 font-medium">Size/Description</th>
                    <th className="pb-3 font-medium">Booking Unit</th>
                    <th className="pb-3 font-medium">Digital Pricing</th>
                    <th className="pb-3 font-medium">Static Pricing</th>
                    <th className="pb-3 font-medium">Billing</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        Loading billboards...
                      </td>
                    </tr>
                  ) : paginatedBillboards.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        No billboards found matching your criteria
                      </td>
                    </tr>
                  ) : (
                    paginatedBillboards.map((billboard) => (
                      <tr key={billboard.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4">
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
                        </td>
                        <td className="py-4">
                          <div className="text-sm">
                            <div className="font-medium">{billboard.size}</div>
                            <div className="text-gray-500">{billboard.type}</div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="text-sm text-gray-600">Per Slot</div>
                        </td>
                        <td className="py-4">
                          <div className="text-sm">
                            <div className="font-medium">{billboard.digitalPrice}</div>
                            <div className="text-gray-500">Per Day</div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="text-sm">
                            <div className="font-medium">{billboard.staticPrice}</div>
                            <div className="text-gray-500">Per Day</div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="text-sm text-gray-600">
                            <div>W: {billboard.weeklyPrice}</div>
                            <div>M: {billboard.monthly4Price}</div>
                          </div>
                        </td>
                        <td className="py-4">
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            Edit
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredBillboards.length)} of {filteredBillboards.length} billboards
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