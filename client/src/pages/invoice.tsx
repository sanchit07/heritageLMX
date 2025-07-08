import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Search, Filter, Plus, Calendar, X, CalendarIcon, MoreHorizontal, Trash2, Archive, History, Edit, Folder, FolderOpen, ChevronDown, ChevronRight, Settings } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { format, addDays, isAfter } from "date-fns";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface Invoice {
  id: string;
  status: "draft" | "finalised" | "sent" | "paid" | "partially_paid" | "overdue" | "cancelled" | "archived";
  buyer: string;
  brand: string;
  createdBy: string;
  createdDate: string;
  dueDate: string;
  paymentTerms: "Net 15" | "Net 30" | "Net 45" | "Net 60" | "Due on Receipt";
  campaigns: number;
  totalAmount: number;
  campaignType: "traditional" | "programmatic" | "hybrid";
  originalId?: string;
  isSplit?: boolean;
  splitInvoices?: string[];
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

// Utility function to calculate due date based on payment terms
const calculateDueDate = (createdDate: string, paymentTerms: Invoice['paymentTerms']) => {
  const created = new Date(createdDate);
  switch (paymentTerms) {
    case "Due on Receipt":
      return created;
    case "Net 15":
      return addDays(created, 15);
    case "Net 30":
      return addDays(created, 30);
    case "Net 45":
      return addDays(created, 45);
    case "Net 60":
      return addDays(created, 60);
    default:
      return addDays(created, 30);
  }
};

// Utility function to check if invoice is overdue
const isInvoiceOverdue = (invoice: Invoice) => {
  if (invoice.status === "paid" || invoice.status === "cancelled" || invoice.status === "archived" || invoice.status === "draft") {
    return false;
  }
  const dueDate = new Date(invoice.dueDate);
  const today = new Date();
  return isAfter(today, dueDate);
};

// Mock data for invoices including original-split relationships
const mockInvoices: Invoice[] = [
  // Original invoice with splits
  {
    id: "INV-202406-001",
    status: "partially_paid",
    buyer: "Samsung Electronics",
    brand: "Samsung",
    createdBy: "MediaWorks Admin",
    createdDate: "2025-06-17",
    dueDate: "2025-07-17",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 924870,
    campaignType: "programmatic",
    splitInvoices: ["INV-202406-001-A", "INV-202406-001-B", "INV-202406-001-C", "INV-202406-001-D", "INV-202406-001-E"]
  },
  // Split invoices
  {
    id: "INV-202406-001-A",
    status: "paid",
    buyer: "Samsung Electronics",
    brand: "Samsung",
    createdBy: "MediaWorks Admin",
    createdDate: "2025-06-17",
    dueDate: "2025-07-17",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 184974,
    campaignType: "programmatic",
    originalId: "INV-202406-001",
    isSplit: true
  },
  {
    id: "INV-202406-001-B",
    status: "paid",
    buyer: "Samsung Electronics",
    brand: "Samsung",
    createdBy: "MediaWorks Admin",
    createdDate: "2025-06-17",
    dueDate: "2025-08-16",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 184974,
    campaignType: "programmatic",
    originalId: "INV-202406-001",
    isSplit: true
  },
  {
    id: "INV-202406-001-C",
    status: "finalised",
    buyer: "Samsung Electronics",
    brand: "Samsung",
    createdBy: "MediaWorks Admin",
    createdDate: "2025-06-17",
    dueDate: "2025-09-16",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 184974,
    campaignType: "programmatic",
    originalId: "INV-202406-001",
    isSplit: true
  },
  {
    id: "INV-202406-001-D",
    status: "sent",
    buyer: "Samsung Electronics",
    brand: "Samsung",
    createdBy: "MediaWorks Admin",
    createdDate: "2024-12-01",
    dueDate: "2024-12-31",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 184974,
    campaignType: "programmatic",
    originalId: "INV-202406-001",
    isSplit: true
  },
  {
    id: "INV-202406-001-E",
    status: "paid",
    buyer: "Samsung Electronics",
    brand: "Samsung",
    createdBy: "MediaWorks Admin",
    createdDate: "2025-06-17",
    dueDate: "2025-07-17",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 184974,
    campaignType: "programmatic",
    originalId: "INV-202406-001",
    isSplit: true
  },
  // Regular invoices
  {
    id: "INV-2024-001",
    status: "paid",
    buyer: "ABC Marketing Agency",
    brand: "Nike Malaysia",
    createdBy: "John Smith",
    createdDate: "2024-01-15",
    dueDate: "2024-02-14",
    paymentTerms: "Net 30",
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
    createdDate: "2024-11-20",
    dueDate: "2024-12-20",
    paymentTerms: "Net 30",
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
    dueDate: "2024-02-24",
    paymentTerms: "Net 30",
    campaigns: 5,
    totalAmount: 200000,
    campaignType: "hybrid"
  },
  {
    id: "INV-2024-004",
    status: "sent",
    buyer: "Creative Agency Ltd",
    brand: "Coca-Cola Malaysia",
    createdBy: "Lisa Wong",
    createdDate: "2024-11-10",
    dueDate: "2024-11-25",
    paymentTerms: "Net 15",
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
    dueDate: "2024-02-29",
    paymentTerms: "Net 30",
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
    dueDate: "2024-03-02",
    paymentTerms: "Net 30",
    campaigns: 2,
    totalAmount: 75000,
    campaignType: "traditional"
  }
];

export default function InvoicePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [brandFilter, setBrandFilter] = useState<string[]>([]);
  const [campaignTypeFilter, setCampaignTypeFilter] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState("all");
  const [customDateRange, setCustomDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({ from: undefined, to: undefined });
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [collapsedOriginals, setCollapsedOriginals] = useState<Set<string>>(new Set());
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [selectedInvoiceForStatus, setSelectedInvoiceForStatus] = useState<Invoice | null>(null);
  const { toast } = useToast();

  // Apply automatic overdue detection to invoices with "sent" or "finalised" status
  const invoicesWithOverdueCheck = mockInvoices.map(invoice => {
    if (isInvoiceOverdue(invoice) && (invoice.status === "sent" || invoice.status === "finalised")) {
      return { ...invoice, status: "overdue" as const };
    }
    return invoice;
  });

  // Get unique values for filter options
  const uniqueBrands = Array.from(new Set(invoicesWithOverdueCheck.map(invoice => invoice.brand)));
  const uniqueCampaignTypes = Array.from(new Set(invoicesWithOverdueCheck.map(invoice => invoice.campaignType)));

  // Filter invoices based on search and filters, then apply collapse logic
  const baseFilteredInvoices = invoicesWithOverdueCheck.filter(invoice => {
    const matchesSearch = 
      invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.buyer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.createdBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(invoice.status);
    const matchesBrand = brandFilter.length === 0 || brandFilter.includes(invoice.brand);
    const matchesCampaignType = campaignTypeFilter.length === 0 || campaignTypeFilter.includes(invoice.campaignType);
    
    // Date filter logic
    let matchesDate = true;
    if (dateFilter === "custom" && customDateRange.from && customDateRange.to) {
      const invoiceDate = new Date(invoice.createdDate);
      matchesDate = invoiceDate >= customDateRange.from && invoiceDate <= customDateRange.to;
    } else if (dateFilter !== "all") {
      const today = new Date();
      const invoiceDate = new Date(invoice.createdDate);
      
      switch (dateFilter) {
        case "today":
          matchesDate = invoiceDate.toDateString() === today.toDateString();
          break;
        case "week":
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = invoiceDate >= weekAgo;
          break;
        case "month":
          const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
          matchesDate = invoiceDate >= monthAgo;
          break;
        case "quarter":
          const quarterAgo = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate());
          matchesDate = invoiceDate >= quarterAgo;
          break;
      }
    }

    return matchesSearch && matchesStatus && matchesBrand && matchesCampaignType && matchesDate;
  });

  // Apply collapse logic - hide child invoices when parent is collapsed
  const filteredInvoices = baseFilteredInvoices.filter(invoice => {
    if (invoice.isSplit && invoice.originalId && collapsedOriginals.has(invoice.originalId)) {
      return false;
    }
    return true;
  });

  const getStatusBadgeVariant = (status: Invoice['status']) => {
    switch (status) {
      case "paid":
        return "default";
      case "partially_paid":
        return "secondary";
      case "sent":
        return "secondary";
      case "finalised":
        return "secondary";
      case "draft":
        return "outline";
      case "overdue":
        return "destructive";
      case "cancelled":
        return "destructive";
      case "archived":
        return "outline";
      default:
        return "outline";
    }
  };

  // Toggle collapse/expand for original invoices
  const toggleOriginalCollapse = (originalId: string) => {
    setCollapsedOriginals(prev => {
      const newSet = new Set(prev);
      if (newSet.has(originalId)) {
        newSet.delete(originalId);
      } else {
        newSet.add(originalId);
      }
      return newSet;
    });
  };

  // Action handlers with actual functionality
  const handleDeleteInvoice = (invoiceId: string) => {
    if (confirm(`Are you sure you want to delete invoice ${invoiceId}? This action cannot be undone.`)) {
      // Remove invoice from mockInvoices array
      const updatedInvoices = mockInvoices.filter(invoice => invoice.id !== invoiceId);
      console.log(`Invoice ${invoiceId} deleted successfully`);
      // In real app, this would call API to delete invoice and refresh data
      alert(`Invoice ${invoiceId} has been deleted.`);
    }
  };

  const handleArchiveInvoice = (invoiceId: string) => {
    if (confirm(`Are you sure you want to archive invoice ${invoiceId}?`)) {
      // Update invoice status to archived
      const invoice = mockInvoices.find(inv => inv.id === invoiceId);
      if (invoice) {
        invoice.status = 'archived';
        console.log(`Invoice ${invoiceId} archived successfully`);
        // In real app, this would call API to update status
        alert(`Invoice ${invoiceId} has been archived.`);
      }
    }
  };

  const handleViewHistory = (invoiceId: string) => {
    // Navigate to final invoice page to view change history
    window.location.href = `/invoice/final?id=${invoiceId}`;
  };

  const handleEditInvoice = (invoiceId: string) => {
    // Navigate to invoice summary page for editing
    window.location.href = `/invoice/summary?id=${invoiceId}`;
  };

  const handleChangeStatus = (invoice: Invoice) => {
    setSelectedInvoiceForStatus(invoice);
    setShowStatusDialog(true);
  };

  const updateInvoiceStatus = (newStatus: Invoice['status']) => {
    if (selectedInvoiceForStatus) {
      const invoiceIndex = mockInvoices.findIndex(inv => inv.id === selectedInvoiceForStatus.id);
      if (invoiceIndex !== -1) {
        const oldStatus = mockInvoices[invoiceIndex].status;
        mockInvoices[invoiceIndex].status = newStatus;
        
        toast({
          title: "Status Updated",
          description: `Invoice ${selectedInvoiceForStatus.id} status changed from ${oldStatus} to ${newStatus}`,
        });
        
        setShowStatusDialog(false);
        setSelectedInvoiceForStatus(null);
        
        // Force re-render by updating the search term (triggers filter recalculation)
        setSearchTerm(prev => prev);
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
              <p className="text-sm text-gray-600">Manage and track all invoices</p>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="border-b border-gray-200"></div>

        {/* Summary Stats */}
        <div className="bg-white px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

        {/* Search and Action Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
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
            <Link href="/invoice/create">
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Create Invoice
              </Button>
            </Link>
          </div>
        </div>

        {/* Active Filters Display */}
        <div className="bg-white px-6 py-2 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            {statusFilter.length > 0 && statusFilter.map(status => (
              <Badge key={status} variant="secondary" className="flex items-center gap-1">
                Status: {status}
                <button
                  onClick={() => setStatusFilter(statusFilter.filter(s => s !== status))}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {brandFilter.length > 0 && brandFilter.map(brand => (
              <Badge key={brand} variant="secondary" className="flex items-center gap-1">
                Brand: {brand}
                <button
                  onClick={() => setBrandFilter(brandFilter.filter(b => b !== brand))}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {campaignTypeFilter.length > 0 && campaignTypeFilter.map(type => (
              <Badge key={type} variant="secondary" className="flex items-center gap-1">
                Type: {type}
                <button
                  onClick={() => setCampaignTypeFilter(campaignTypeFilter.filter(t => t !== type))}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {dateFilter !== "all" && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Date: {dateFilter === "custom" && customDateRange.from && customDateRange.to ? 
                  `${format(customDateRange.from, "MMM dd, yyyy")} - ${format(customDateRange.to, "MMM dd, yyyy")}` : 
                  dateFilter}
                <button
                  onClick={() => {
                    setDateFilter("all");
                    setCustomDateRange({ from: undefined, to: undefined });
                  }}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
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
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaigns
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className={`hover:bg-gray-50 ${invoice.isSplit ? 'bg-blue-50/30' : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`flex items-center gap-2 ${invoice.isSplit ? 'ml-6' : ''}`}>
                          {invoice.isSplit && (
                            <div className="w-4 h-4 border-l-2 border-b-2 border-gray-300 flex-shrink-0"></div>
                          )}
                          {invoice.splitInvoices && invoice.splitInvoices.length > 0 && (
                            <button
                              onClick={() => toggleOriginalCollapse(invoice.id)}
                              className="w-5 h-5 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
                            >
                              {collapsedOriginals.has(invoice.id) ? (
                                <FolderOpen className="w-4 h-4 text-gray-600" />
                              ) : (
                                <Folder className="w-4 h-4 text-gray-600" />
                              )}
                            </button>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900">{invoice.id}</div>
                            {invoice.isSplit && invoice.originalId && (
                              <div className="text-xs text-blue-600">Split of {invoice.originalId}</div>
                            )}
                            {invoice.splitInvoices && invoice.splitInvoices.length > 0 && (
                              <div className="text-xs text-gray-500">
                                {invoice.splitInvoices.length} split invoices
                                {collapsedOriginals.has(invoice.id) ? ' (collapsed)' : ' (expanded)'}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusBadgeVariant(invoice.status)}>
                            {invoice.status === "partially_paid" ? "Partially Paid" : invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </Badge>
                          {invoice.isSplit && (
                            <Badge variant="outline" className="text-xs bg-blue-100 text-blue-800 border-blue-200">
                              Split
                            </Badge>
                          )}
                          {invoice.splitInvoices && invoice.splitInvoices.length > 0 && (
                            <Badge variant="outline" className="text-xs bg-green-100 text-green-800 border-green-200">
                              Original
                            </Badge>
                          )}
                        </div>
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
                        <div className="text-sm text-gray-900">{formatDate(invoice.dueDate)}</div>
                        <div className="text-xs text-gray-500">{invoice.paymentTerms}</div>
                        {isInvoiceOverdue(invoice) && (invoice.status === "sent" || invoice.status === "finalised") && (
                          <div className="text-xs text-red-600 font-medium">⚠️ Overdue</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{invoice.campaigns}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          MYR {invoice.totalAmount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              onClick={() => handleEditInvoice(invoice.id)}
                              className="flex items-center gap-2"
                            >
                              <Edit className="h-4 w-4" />
                              Edit Invoice
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleChangeStatus(invoice)}
                              className="flex items-center gap-2"
                            >
                              <Settings className="h-4 w-4" />
                              Change Status
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleViewHistory(invoice.id)}
                              className="flex items-center gap-2"
                            >
                              <History className="h-4 w-4" />
                              View History
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleArchiveInvoice(invoice.id)}
                              className="flex items-center gap-2"
                            >
                              <Archive className="h-4 w-4" />
                              Archive
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteInvoice(invoice.id)}
                              className="flex items-center gap-2 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Status
                  </label>
                  <div className="space-y-2">
                    {["draft", "sent", "paid", "partially_paid", "overdue", "cancelled"].map((status) => (
                      <div key={status} className="flex items-center space-x-2">
                        <Checkbox
                          id={`status-${status}`}
                          checked={statusFilter.includes(status)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setStatusFilter([...statusFilter, status]);
                            } else {
                              setStatusFilter(statusFilter.filter(s => s !== status));
                            }
                          }}
                        />
                        <Label htmlFor={`status-${status}`} className="text-sm capitalize">
                          {status === "partially_paid" ? "Partially Paid" : status}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Brand Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Brand
                  </label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {uniqueBrands.map((brand) => (
                      <div key={brand} className="flex items-center space-x-2">
                        <Checkbox
                          id={`brand-${brand}`}
                          checked={brandFilter.includes(brand)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setBrandFilter([...brandFilter, brand]);
                            } else {
                              setBrandFilter(brandFilter.filter(b => b !== brand));
                            }
                          }}
                        />
                        <Label htmlFor={`brand-${brand}`} className="text-sm">
                          {brand}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Campaign Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Campaign Type
                  </label>
                  <div className="space-y-2">
                    {uniqueCampaignTypes.map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                          id={`type-${type}`}
                          checked={campaignTypeFilter.includes(type)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setCampaignTypeFilter([...campaignTypeFilter, type]);
                            } else {
                              setCampaignTypeFilter(campaignTypeFilter.filter(t => t !== type));
                            }
                          }}
                        />
                        <Label htmlFor={`type-${type}`} className="text-sm capitalize">
                          {type}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Date Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Created On
                  </label>
                  <div className="space-y-3">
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
                        <SelectItem value="custom">Custom Range</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {dateFilter === "custom" && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {customDateRange.from ? (
                                  format(customDateRange.from, "MMM dd, yyyy")
                                ) : (
                                  <span>From date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <CalendarComponent
                                mode="single"
                                selected={customDateRange.from}
                                onSelect={(date) => setCustomDateRange({...customDateRange, from: date})}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {customDateRange.to ? (
                                  format(customDateRange.to, "MMM dd, yyyy")
                                ) : (
                                  <span>To date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <CalendarComponent
                                mode="single"
                                selected={customDateRange.to}
                                onSelect={(date) => setCustomDateRange({...customDateRange, to: date})}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Panel Footer */}
              <div className="border-t p-4 flex justify-between gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setStatusFilter([]);
                    setBrandFilter([]);
                    setCampaignTypeFilter([]);
                    setDateFilter("all");
                    setCustomDateRange({ from: undefined, to: undefined });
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

      {/* Status Change Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Invoice Status</DialogTitle>
          </DialogHeader>
          
          {selectedInvoiceForStatus && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-gray-900">
                  Invoice: {selectedInvoiceForStatus.id}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Current Status: <Badge variant={getStatusBadgeVariant(selectedInvoiceForStatus.status)} className="ml-1 capitalize">
                    {selectedInvoiceForStatus.status}
                  </Badge>
                </div>
                <div className="text-sm text-gray-600">
                  Buyer: {selectedInvoiceForStatus.buyer}
                </div>
                <div className="text-sm text-gray-600">
                  Amount: MYR {selectedInvoiceForStatus.totalAmount.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">
                  Due Date: {formatDate(selectedInvoiceForStatus.dueDate)} ({selectedInvoiceForStatus.paymentTerms})
                </div>
                {isInvoiceOverdue(selectedInvoiceForStatus) && (
                  <div className="text-sm text-red-600 font-medium">
                    ⚠️ This invoice is overdue
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Select New Status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["draft", "finalised", "sent", "paid", "partially_paid", "overdue", "cancelled", "archived"] as Invoice['status'][]).map((status) => (
                    <Button
                      key={status}
                      variant={selectedInvoiceForStatus.status === status ? "default" : "outline"}
                      size="sm"
                      disabled={selectedInvoiceForStatus.status === status}
                      onClick={() => updateInvoiceStatus(status)}
                      className="justify-start capitalize"
                    >
                      {status === "partially_paid" ? "Partially Paid" : status}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowStatusDialog(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}