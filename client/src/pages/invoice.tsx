import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Plus, Calendar, X } from "lucide-react";
import { Sidebar } from "@/components/sidebar";

interface Invoice {
  id: string;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  buyer: string;
  brand: string;
  createdBy: string;
  createdDate: string;
  campaigns: number;
  totalAmount: number;
  campaignType: "traditional" | "programmatic" | "hybrid";
}

// Utility function to format dates as MMM DD, YYYY
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
};

// Mock data for invoices
const mockInvoices: Invoice[] = [
  {
    id: "INV-2024-001",
    status: "paid",
    buyer: "ABC Marketing Agency",
    brand: "Nike Malaysia",
    createdBy: "John Smith",
    createdDate: "2024-01-15",
    campaigns: 3,
    totalAmount: 125000,
    campaignType: "traditional"
  },
  {
    id: "INV-2024-002",
    status: "sent",
    buyer: "XYZ Digital Solutions",
    brand: "Samsung Electronics",
    createdBy: "Sarah Johnson",
    createdDate: "2024-01-20",
    campaigns: 2,
    totalAmount: 85000,
    campaignType: "programmatic"
  },
  {
    id: "INV-2024-003",
    status: "draft",
    buyer: "Media Works Inc",
    brand: "McDonald's Malaysia",
    createdBy: "Mike Chen",
    createdDate: "2024-01-25",
    campaigns: 5,
    totalAmount: 200000,
    campaignType: "hybrid"
  },
  {
    id: "INV-2024-004",
    status: "overdue",
    buyer: "Creative Agency Ltd",
    brand: "Coca-Cola Malaysia",
    createdBy: "Lisa Wong",
    createdDate: "2024-01-10",
    campaigns: 1,
    totalAmount: 45000,
    campaignType: "traditional"
  },
  {
    id: "INV-2024-005",
    status: "sent",
    buyer: "Digital Marketing Pro",
    brand: "Toyota Malaysia",
    createdBy: "David Lee",
    createdDate: "2024-01-30",
    campaigns: 4,
    totalAmount: 150000,
    campaignType: "programmatic"
  },
  {
    id: "INV-2024-006",
    status: "cancelled",
    buyer: "Marketing Solutions Ltd",
    brand: "Pepsi Malaysia",
    createdBy: "Anna Rodriguez",
    createdDate: "2024-02-01",
    campaigns: 2,
    totalAmount: 75000,
    campaignType: "traditional"
  }
];

export default function InvoicePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [campaignTypeFilter, setCampaignTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Get unique values for filter options
  const uniqueBrands = Array.from(new Set(mockInvoices.map(invoice => invoice.brand)));
  const uniqueCampaignTypes = Array.from(new Set(mockInvoices.map(invoice => invoice.campaignType)));

  // Filter invoices based on search and filters
  const filteredInvoices = mockInvoices.filter(invoice => {
    const matchesSearch = 
      invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.buyer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.createdBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    const matchesBrand = brandFilter === "all" || invoice.brand === brandFilter;
    const matchesCampaignType = campaignTypeFilter === "all" || invoice.campaignType === campaignTypeFilter;

    return matchesSearch && matchesStatus && matchesBrand && matchesCampaignType;
  });

  const getStatusBadgeVariant = (status: Invoice['status']) => {
    switch (status) {
      case "paid":
        return "default";
      case "sent":
        return "secondary";
      case "draft":
        return "outline";
      case "overdue":
        return "destructive";
      case "cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
              <p className="text-sm text-gray-600">Manage and track all invoices</p>
            </div>
          </div>
          
          {/* Search and Action Bar */}
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Apply Filter Button */}
            <Button 
              variant="outline" 
              onClick={() => setShowFilterPanel(true)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Apply Filter
            </Button>

            {/* Create Invoice Button */}
            <Button className="bg-red-600 hover:bg-red-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Create Invoice
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto p-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Invoice ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Buyer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created By
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaigns
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{invoice.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusBadgeVariant(invoice.status)}>
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.buyer}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.brand}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.createdBy}</div>
                        <div className="text-xs text-gray-500">{formatDate(invoice.createdDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.campaigns}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          MYR {invoice.totalAmount.toLocaleString()}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredInvoices.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-500">
                  <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No invoices found</h3>
                  <p className="text-sm">Try adjusting your search or filter criteria</p>
                </div>
              </div>
            )}
          </div>

          {/* Summary Stats */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-2xl font-bold text-gray-900">{filteredInvoices.length}</div>
              <div className="text-sm text-gray-500">Total Invoices</div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-2xl font-bold text-green-600">
                {filteredInvoices.filter(i => i.status === 'paid').length}
              </div>
              <div className="text-sm text-gray-500">Paid</div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-2xl font-bold text-orange-600">
                {filteredInvoices.filter(i => i.status === 'sent').length}
              </div>
              <div className="text-sm text-gray-500">Sent</div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-2xl font-bold text-red-600">
                {filteredInvoices.filter(i => i.status === 'overdue').length}
              </div>
              <div className="text-sm text-gray-500">Overdue</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Side Panel */}
      {showFilterPanel && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              {/* Panel Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Filter Invoices</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowFilterPanel(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Filter Content */}
              <div className="flex-1 p-4 space-y-6">
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Brand Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand
                  </label>
                  <Select value={brandFilter} onValueChange={setBrandFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      {uniqueBrands.map(brand => (
                        <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Campaign Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Campaign Type
                  </label>
                  <Select value={campaignTypeFilter} onValueChange={setCampaignTypeFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select campaign type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {uniqueCampaignTypes.map(type => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date Range
                  </label>
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select date range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Dates</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="quarter">This Quarter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Panel Footer */}
              <div className="border-t p-4 flex justify-between gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setStatusFilter("all");
                    setBrandFilter("all");
                    setCampaignTypeFilter("all");
                    setDateFilter("all");
                  }}
                  className="flex-1"
                >
                  Clear All
                </Button>
                <Button 
                  onClick={() => setShowFilterPanel(false)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}