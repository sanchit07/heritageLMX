import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Search, Filter, Settings, ArrowLeft, CalendarIcon, X, ChevronDown, Check } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { format } from "date-fns";
import { Link } from "wouter";

interface Campaign {
  id: string;
  name: string;
  type: "traditional" | "programmatic";
  dealType?: "Programmatic Guaranteed" | "Preferred Deal" | "Private Auction" | "Evergreen PMP" | "Open Auction";
  company: string;
  brand: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  status: "active" | "completed" | "paused" | "draft";
  reach?: number;
  cpm?: number;
  cps?: number;
  dsp?: string;
  buyer?: string;
  agency?: string;
  invoiceCount?: number; // Number of invoices this campaign has been included in
}

// Mock campaign data
const mockCampaigns: Campaign[] = [
  {
    id: "CAM-001",
    name: "Summer Fashion Campaign",
    type: "traditional",
    company: "Nike Inc.",
    brand: "Nike",
    startDate: "2025-06-01",
    endDate: "2025-08-31",
    totalCost: 125000,
    status: "active",
    reach: 2500000,
    cpm: 15.5,
    cps: 0.85,
    buyer: "MediaCorp",
    agency: "WPP Group",
    invoiceCount: 2
  },
  {
    id: "CAM-002", 
    name: "Tech Product Launch",
    type: "programmatic",
    dealType: "Programmatic Guaranteed",
    company: "Samsung Electronics",
    brand: "Samsung",
    startDate: "2025-05-15",
    endDate: "2025-07-15",
    totalCost: 280000,
    status: "completed",
    reach: 4200000,
    cpm: 12.3,
    cps: 0.92,
    dsp: "The Trade Desk",
    buyer: "GroupM",
    agency: "Publicis",
    invoiceCount: 1
  },
  {
    id: "CAM-003",
    name: "Holiday Shopping Drive",
    type: "traditional",
    company: "The Coca-Cola Company",
    brand: "Coca-Cola",
    startDate: "2025-11-01",
    endDate: "2025-12-31",
    totalCost: 450000,
    status: "draft",
    reach: 6800000,
    cpm: 18.2,
    cps: 1.12,
    buyer: "Omnicom",
    agency: "Havas",
    invoiceCount: 0
  },
  {
    id: "CAM-004",
    name: "Spring Automotive Show",
    type: "programmatic",
    dealType: "Private Auction",
    company: "Toyota Motor Corporation",
    brand: "Toyota",
    startDate: "2025-03-01",
    endDate: "2025-05-31",
    totalCost: 320000,
    status: "paused",
    reach: 3900000,
    cpm: 14.7,
    cps: 0.98,
    dsp: "Adobe Advertising Cloud",
    buyer: "Dentsu",
    agency: "IPG",
    invoiceCount: 3
  },
  {
    id: "CAM-005",
    name: "Back to School Campaign",
    type: "traditional",
    company: "Apple Inc.",
    brand: "Apple",
    startDate: "2025-08-01",
    endDate: "2025-09-30",
    totalCost: 750000,
    status: "active",
    reach: 8500000,
    cpm: 22.1,
    cps: 1.45,
    buyer: "Zenith Media",
    agency: "Ogilvy",
    invoiceCount: 0
  },
  {
    id: "CAM-006",
    name: "Gaming Console Launch",
    type: "programmatic",
    dealType: "Preferred Deal",
    company: "Sony Corporation",
    brand: "Sony",
    startDate: "2025-04-01",
    endDate: "2025-06-30",
    totalCost: 195000,
    status: "active",
    reach: 3200000,
    cpm: 13.8,
    cps: 0.89,
    dsp: "Google DV360",
    buyer: "Mindshare",
    agency: "GroupM",
    invoiceCount: 1
  },
  {
    id: "CAM-007",
    name: "Energy Drink Promotion",
    type: "programmatic", 
    dealType: "Open Auction",
    company: "Red Bull GmbH",
    brand: "Red Bull",
    startDate: "2025-07-01",
    endDate: "2025-09-15",
    totalCost: 85000,
    status: "draft",
    reach: 1800000,
    cpm: 9.2,
    cps: 0.67,
    dsp: "Amazon DSP",
    buyer: "Havas Media",
    agency: "Havas",
    invoiceCount: 0
  },
  {
    id: "CAM-008",
    name: "Luxury Watch Campaign",
    type: "programmatic",
    dealType: "Evergreen PMP",
    company: "Rolex SA",
    brand: "Rolex",
    startDate: "2025-01-01",
    endDate: "2025-12-31",
    totalCost: 980000,
    status: "active",
    reach: 5500000,
    cpm: 28.5,
    cps: 1.89,
    dsp: "Microsoft Advertising",
    buyer: "Wavemaker",
    agency: "GroupM",
    invoiceCount: 4
  }
];

export default function CreateInvoicePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showModifyTable, setShowModifyTable] = useState(false);

  // Filter states
  const [companyFilter, setCompanyFilter] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [dealTypeFilter, setDealTypeFilter] = useState<string[]>([]);
  const [dspFilter, setDspFilter] = useState<string[]>([]);
  const [buyerFilter, setBuyerFilter] = useState<string[]>([]);
  const [brandFilter, setBrandFilter] = useState<string[]>([]);
  const [agencyFilter, setAgencyFilter] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState("all");
  const [customDateRange, setCustomDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({ from: undefined, to: undefined });

  // Optional columns visibility
  const [visibleColumns, setVisibleColumns] = useState({
    reach: false,
    cpm: false,
    cps: false,
    dsp: false,
    buyer: false,
    agency: false
  });

  // Get unique values for filters
  const uniqueCompanies = Array.from(new Set(mockCampaigns.map(c => c.company)));
  const uniqueTypes = Array.from(new Set(mockCampaigns.map(c => c.type)));
  const uniqueDealTypes = Array.from(new Set(mockCampaigns.map(c => c.dealType).filter(Boolean))) as string[];
  const uniqueDsps = Array.from(new Set(mockCampaigns.map(c => c.dsp).filter(Boolean))) as string[];
  const uniqueBuyers = Array.from(new Set(mockCampaigns.map(c => c.buyer).filter(Boolean))) as string[];
  const uniqueBrands = Array.from(new Set(mockCampaigns.map(c => c.brand)));
  const uniqueAgencies = Array.from(new Set(mockCampaigns.map(c => c.agency).filter(Boolean))) as string[];

  // Filter campaigns
  const filteredCampaigns = mockCampaigns.filter(campaign => {
    const matchesSearch = 
      campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany = companyFilter.length === 0 || companyFilter.includes(campaign.company);
    const matchesType = typeFilter.length === 0 || typeFilter.includes(campaign.type);
    const matchesDealType = dealTypeFilter.length === 0 || (campaign.dealType && dealTypeFilter.includes(campaign.dealType));
    const matchesDsp = dspFilter.length === 0 || (campaign.dsp && dspFilter.includes(campaign.dsp));
    const matchesBuyer = buyerFilter.length === 0 || (campaign.buyer && buyerFilter.includes(campaign.buyer));
    const matchesBrand = brandFilter.length === 0 || brandFilter.includes(campaign.brand);
    const matchesAgency = agencyFilter.length === 0 || (campaign.agency && agencyFilter.includes(campaign.agency));

    // Date filter logic
    let matchesDate = true;
    if (dateFilter === "custom" && customDateRange.from && customDateRange.to) {
      const campaignStart = new Date(campaign.startDate);
      const campaignEnd = new Date(campaign.endDate);
      matchesDate = (campaignStart >= customDateRange.from && campaignStart <= customDateRange.to) ||
                   (campaignEnd >= customDateRange.from && campaignEnd <= customDateRange.to);
    }

    return matchesSearch && matchesCompany && matchesType && matchesDealType && matchesDsp && matchesBuyer && matchesBrand && matchesAgency && matchesDate;
  });

  const handleCampaignSelect = (campaignId: string) => {
    setSelectedCampaigns(prev => 
      prev.includes(campaignId) 
        ? prev.filter(id => id !== campaignId)
        : [...prev, campaignId]
    );
  };

  const handleSelectAll = () => {
    if (selectedCampaigns.length === filteredCampaigns.length) {
      setSelectedCampaigns([]);
    } else {
      setSelectedCampaigns(filteredCampaigns.map(c => c.id));
    }
  };

  const getStatusBadgeVariant = (status: Campaign['status']) => {
    switch (status) {
      case "active":
        return "default";
      case "completed":
        return "secondary";
      case "paused":
        return "outline";
      case "draft":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "MMM dd, yyyy");
  };

  const clearAllFilters = () => {
    setCompanyFilter([]);
    setTypeFilter([]);
    setDealTypeFilter([]);
    setDspFilter([]);
    setBuyerFilter([]);
    setBrandFilter([]);
    setAgencyFilter([]);
    setDateFilter("all");
    setCustomDateRange({ from: undefined, to: undefined });
  };

  // Multi-select dropdown component
  const MultiSelectDropdown = ({ 
    label, 
    options, 
    selectedValues, 
    onSelectionChange,
    placeholder = "Select options..."
  }: {
    label: string;
    options: string[];
    selectedValues: string[];
    onSelectionChange: (values: string[]) => void;
    placeholder?: string;
  }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleOption = (option: string) => {
      if (selectedValues.includes(option)) {
        onSelectionChange(selectedValues.filter(v => v !== option));
      } else {
        onSelectionChange([...selectedValues, option]);
      }
    };

    const displayText = selectedValues.length === 0 
      ? placeholder 
      : selectedValues.length === 1 
        ? selectedValues[0]
        : `${selectedValues.length} selected`;

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between text-left font-normal"
              onClick={() => setIsOpen(!isOpen)}
            >
              <span className={selectedValues.length === 0 ? "text-gray-500" : ""}>
                {displayText}
              </span>
              <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <div className="max-h-60 overflow-y-auto">
              {options.map((option) => (
                <div
                  key={option}
                  className="flex items-center space-x-2 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                  onClick={() => toggleOption(option)}
                >
                  <div className="flex items-center space-x-2 flex-1">
                    {selectedValues.includes(option) && (
                      <Check className="h-4 w-4 text-blue-600" />
                    )}
                    <span className={`text-sm ${selectedValues.includes(option) ? 'font-medium' : ''}`}>
                      {option}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
              <p className="text-sm text-gray-600">Select campaigns to include in the invoice</p>
            </div>
            <Link href="/invoice">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Invoices
              </Button>
            </Link>
          </div>
        </div>

        {/* Separator */}
        <div className="border-b border-gray-200"></div>

        

        {/* Search and Controls */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search campaigns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Filters
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowModifyTable(!showModifyTable)}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Modify Table
            </Button>
            <Link href="/invoice/summary">
              <Button 
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={selectedCampaigns.length === 0}
              >
                Create Invoice ({selectedCampaigns.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Active Filters */}
        {(typeFilter.length > 0 || dspFilter.length > 0 || buyerFilter.length > 0 || brandFilter.length > 0 || agencyFilter.length > 0 || dateFilter !== "all") && (
          <div className="bg-white px-6 py-2 border-b border-gray-200">
            <div className="flex flex-wrap gap-2">
              {typeFilter.map(type => (
                <Badge key={type} variant="secondary" className="flex items-center gap-1">
                  Type: {type}
                  <button
                    onClick={() => setTypeFilter(typeFilter.filter(t => t !== type))}
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
              {/* Similar badges for other filters... */}
              <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs">
                Clear All
              </Button>
            </div>
          </div>
        )}

        {/* Campaign Table */}
        <div className="flex-1 overflow-auto p-6">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <Checkbox
                        checked={selectedCampaigns.length === filteredCampaigns.length && filteredCampaigns.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaign Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Start Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      End Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Cost
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    {visibleColumns.reach && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reach
                      </th>
                    )}
                    {visibleColumns.cpm && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CPM
                      </th>
                    )}
                    {visibleColumns.cps && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CPS
                      </th>
                    )}
                    {visibleColumns.dsp && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        DSP
                      </th>
                    )}
                    {visibleColumns.buyer && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Buyer
                      </th>
                    )}
                    {visibleColumns.agency && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Agency
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCampaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Checkbox
                          checked={selectedCampaigns.includes(campaign.id)}
                          onCheckedChange={() => handleCampaignSelect(campaign.id)}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                            <div className="text-xs text-gray-500">{campaign.id}</div>
                          </div>
                          {campaign.invoiceCount && campaign.invoiceCount > 0 && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                              {campaign.invoiceCount} invoice{campaign.invoiceCount > 1 ? 's' : ''}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900 capitalize">{campaign.type}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{campaign.brand}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(campaign.startDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(campaign.endDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          MYR {campaign.totalCost.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusBadgeVariant(campaign.status)}>
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </Badge>
                      </td>
                      {visibleColumns.reach && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{campaign.reach?.toLocaleString()}</div>
                        </td>
                      )}
                      {visibleColumns.cpm && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">MYR {campaign.cpm?.toFixed(2)}</div>
                        </td>
                      )}
                      {visibleColumns.cps && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">MYR {campaign.cps?.toFixed(2)}</div>
                        </td>
                      )}
                      {visibleColumns.dsp && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{campaign.dsp}</div>
                        </td>
                      )}
                      {visibleColumns.buyer && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{campaign.buyer}</div>
                        </td>
                      )}
                      {visibleColumns.agency && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{campaign.agency}</div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredCampaigns.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-500">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No campaigns found</h3>
                  <p className="text-sm">Try adjusting your search or filter criteria</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              {/* Fixed Header */}
              <div className="flex items-center justify-between p-4 border-b bg-white sticky top-0 z-10">
                <h2 className="text-lg font-semibold">Filter Campaigns</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowFilters(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {/* Scrollable Content */}
              <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                {/* Company Filter */}
                <MultiSelectDropdown
                  label="Company"
                  options={uniqueCompanies}
                  selectedValues={companyFilter}
                  onSelectionChange={setCompanyFilter}
                  placeholder="Select companies..."
                />

                {/* Campaign Type Filter */}
                <MultiSelectDropdown
                  label="Campaign Type"
                  options={uniqueTypes.map(type => type.charAt(0).toUpperCase() + type.slice(1))}
                  selectedValues={typeFilter.map(type => type.charAt(0).toUpperCase() + type.slice(1))}
                  onSelectionChange={(values) => setTypeFilter(values.map(v => v.toLowerCase()))}
                  placeholder="Select campaign types..."
                />

                {/* Deal Type Filter (for Programmatic) */}
                {uniqueDealTypes.length > 0 && (
                  <MultiSelectDropdown
                    label="Deal Type"
                    options={uniqueDealTypes}
                    selectedValues={dealTypeFilter}
                    onSelectionChange={setDealTypeFilter}
                    placeholder="Select deal types..."
                  />
                )}

                {/* DSP Filter */}
                <MultiSelectDropdown
                  label="DSP"
                  options={uniqueDsps}
                  selectedValues={dspFilter}
                  onSelectionChange={setDspFilter}
                  placeholder="Select DSPs..."
                />

                {/* Buyer Filter */}
                <MultiSelectDropdown
                  label="Buyer"
                  options={uniqueBuyers}
                  selectedValues={buyerFilter}
                  onSelectionChange={setBuyerFilter}
                  placeholder="Select buyers..."
                />

                {/* Brand Filter */}
                <MultiSelectDropdown
                  label="Brand"
                  options={uniqueBrands}
                  selectedValues={brandFilter}
                  onSelectionChange={setBrandFilter}
                  placeholder="Select brands..."
                />

                {/* Agency Filter */}
                <MultiSelectDropdown
                  label="Agency"
                  options={uniqueAgencies}
                  selectedValues={agencyFilter}
                  onSelectionChange={setAgencyFilter}
                  placeholder="Select agencies..."
                />

                {/* Date Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Campaign Period</label>
                  <div className="space-y-3">
                    <Select value={dateFilter} onValueChange={setDateFilter}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select date range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Dates</SelectItem>
                        <SelectItem value="active">Currently Active</SelectItem>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="custom">Custom Range</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {dateFilter === "custom" && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left font-normal">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {customDateRange.from ? format(customDateRange.from, "MMM dd, yyyy") : <span>From date</span>}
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
                              <Button variant="outline" className="w-full justify-start text-left font-normal">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {customDateRange.to ? format(customDateRange.to, "MMM dd, yyyy") : <span>To date</span>}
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

              {/* Fixed Footer */}
              <div className="border-t p-4 flex justify-between gap-3 bg-white sticky bottom-0 z-10">
                <Button variant="outline" onClick={clearAllFilters} className="flex-1">
                  Clear All
                </Button>
                <Button 
                  onClick={() => setShowFilters(false)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modify Table Panel */}
      {showModifyTable && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Modify Table Columns</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowModifyTable(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="flex-1 p-4 space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  Select additional columns to display in the table:
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="reach"
                      checked={visibleColumns.reach}
                      onCheckedChange={(checked) => 
                        setVisibleColumns(prev => ({ ...prev, reach: !!checked }))
                      }
                    />
                    <Label htmlFor="reach" className="text-sm">Reach</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="cpm"
                      checked={visibleColumns.cpm}
                      onCheckedChange={(checked) => 
                        setVisibleColumns(prev => ({ ...prev, cpm: !!checked }))
                      }
                    />
                    <Label htmlFor="cpm" className="text-sm">CPM</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="cps"
                      checked={visibleColumns.cps}
                      onCheckedChange={(checked) => 
                        setVisibleColumns(prev => ({ ...prev, cps: !!checked }))
                      }
                    />
                    <Label htmlFor="cps" className="text-sm">CPS</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="dsp"
                      checked={visibleColumns.dsp}
                      onCheckedChange={(checked) => 
                        setVisibleColumns(prev => ({ ...prev, dsp: !!checked }))
                      }
                    />
                    <Label htmlFor="dsp" className="text-sm">DSP</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="buyer"
                      checked={visibleColumns.buyer}
                      onCheckedChange={(checked) => 
                        setVisibleColumns(prev => ({ ...prev, buyer: !!checked }))
                      }
                    />
                    <Label htmlFor="buyer" className="text-sm">Buyer</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="agency"
                      checked={visibleColumns.agency}
                      onCheckedChange={(checked) => 
                        setVisibleColumns(prev => ({ ...prev, agency: !!checked }))
                      }
                    />
                    <Label htmlFor="agency" className="text-sm">Agency</Label>
                  </div>
                </div>
              </div>

              <div className="border-t p-4">
                <Button 
                  onClick={() => setShowModifyTable(false)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  Apply Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}