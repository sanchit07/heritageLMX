import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { ArrowLeft, Plus, Trash2, FileText, Split, CalendarIcon, X, Edit } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { format, addMonths, startOfMonth, endOfMonth, addDays } from "date-fns";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface Campaign {
  id: string;
  name: string;
  type: string;
  dealType?: string;
  brand: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  status: string;
  reach?: number;
  cpm?: number;
  cps?: number;
  dsp?: string;
  buyer?: string;
  agency?: string;
  impressions?: number;
}

interface CustomFee {
  id: string;
  name: string;
  type: 'percentage' | 'absolute';
  value: number;
  appliesTo: 'media' | 'subtotal' | 'total';
}

interface InvoiceSplit {
  id: string;
  invoiceId: string;
  startDate: Date;
  endDate: Date;
  amount: number;
  notes: string;
  dueDate: Date;
  paymentTerms: string;
}

// Mock campaign data - same as create-invoice
const mockCampaigns: Campaign[] = [
  {
    id: "CAM-002", 
    name: "Tech Product Launch",
    type: "programmatic",
    dealType: "Programmatic Guaranteed",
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
    impressions: 22764227
  },
  {
    id: "CAM-004",
    name: "Spring Automotive Show",
    type: "programmatic",
    dealType: "Private Auction",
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
    impressions: 21768707
  },
  {
    id: "CAM-006",
    name: "Gaming Console Launch",
    type: "programmatic",
    dealType: "Preferred Deal",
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
    impressions: 14130435
  }
];

export default function InvoiceSummaryPage() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Get selected campaigns from URL params or mock selection
  const selectedCampaignIds = ["CAM-002", "CAM-004", "CAM-006"]; // Mock selected campaigns
  const selectedCampaigns = mockCampaigns.filter(c => selectedCampaignIds.includes(c.id));
  
  // Invoice date management
  const [dueDate, setDueDate] = useState<Date>(addDays(new Date(), 30));
  const [paymentTerms, setPaymentTerms] = useState<string>("Net 30");

  const [customFees, setCustomFees] = useState<CustomFee[]>([
    {
      id: "1",
      name: "Platform Fee",
      type: "percentage",
      value: 10,
      appliesTo: "media"
    },
    {
      id: "2", 
      name: "GST",
      type: "percentage",
      value: 6,
      appliesTo: "subtotal"
    }
  ]);

  // Split invoice state
  const [showSplitInvoice, setShowSplitInvoice] = useState(false);
  const [splitType, setSplitType] = useState<'monthly' | 'custom' | '28days'>('monthly');
  const [invoiceSplits, setInvoiceSplits] = useState<InvoiceSplit[]>([]);
  const [savedSplits, setSavedSplits] = useState<InvoiceSplit[]>([]);
  const [baseInvoiceId] = useState("INV-202406-001");

  // Calculate due date based on payment terms
  const calculateDueDate = (createdDate: Date, terms: string) => {
    switch (terms) {
      case "Due on Receipt":
        return createdDate;
      case "Net 15":
        return addDays(createdDate, 15);
      case "Net 30":
        return addDays(createdDate, 30);
      case "Net 45":
        return addDays(createdDate, 45);
      case "Net 60":
        return addDays(createdDate, 60);
      default:
        return addDays(createdDate, 30);
    }
  };

  // Update due date when payment terms change
  const handlePaymentTermsChange = (terms: string) => {
    setPaymentTerms(terms);
    const newDueDate = calculateDueDate(new Date(), terms);
    setDueDate(newDueDate);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "MMM dd, yyyy");
  };

  const addCustomFee = () => {
    const newFee: CustomFee = {
      id: Date.now().toString(),
      name: "",
      type: "percentage",
      value: 0,
      appliesTo: "media"
    };
    setCustomFees([...customFees, newFee]);
  };

  const updateCustomFee = (id: string, field: keyof CustomFee, value: any) => {
    setCustomFees(fees => fees.map(fee => 
      fee.id === id ? { ...fee, [field]: value } : fee
    ));
  };

  const removeCustomFee = (id: string) => {
    setCustomFees(fees => fees.filter(fee => fee.id !== id));
  };

  // Split invoice functions
  const generateMonthlySplits = () => {
    const campaignStart = new Date(Math.min(...selectedCampaigns.map(c => new Date(c.startDate).getTime())));
    const campaignEnd = new Date(Math.max(...selectedCampaigns.map(c => new Date(c.endDate).getTime())));
    
    const splits: InvoiceSplit[] = [];
    let currentDate = startOfMonth(campaignStart);
    let splitIndex = 0;
    
    while (currentDate <= campaignEnd) {
      const monthEnd = endOfMonth(currentDate);
      const endDate = monthEnd > campaignEnd ? campaignEnd : monthEnd;
      
      const split: InvoiceSplit = {
        id: Date.now().toString() + splitIndex,
        invoiceId: `${baseInvoiceId}-${String.fromCharCode(65 + splitIndex)}`,
        startDate: currentDate,
        endDate: endDate,
        amount: 0,
        notes: `Monthly invoice for ${format(currentDate, "MMMM yyyy")}`,
        dueDate: addDays(endDate, 30), // Default to 30 days after end date
        paymentTerms: "Net 30"
      };
      
      splits.push(split);
      currentDate = addMonths(currentDate, 1);
      currentDate = startOfMonth(currentDate);
      splitIndex++;
    }
    
    // Distribute amount evenly
    const amountPerSplit = Math.round(grandTotal / splits.length);
    splits.forEach((split, index) => {
      split.amount = index === splits.length - 1 
        ? grandTotal - (amountPerSplit * (splits.length - 1)) // Last split gets remainder
        : amountPerSplit;
    });
    
    setInvoiceSplits(splits);
  };

  const generate28DaySplits = () => {
    const campaignStart = new Date(Math.min(...selectedCampaigns.map(c => new Date(c.startDate).getTime())));
    const campaignEnd = new Date(Math.max(...selectedCampaigns.map(c => new Date(c.endDate).getTime())));
    
    const splits: InvoiceSplit[] = [];
    let currentDate = new Date(campaignStart);
    let splitIndex = 0;
    
    while (currentDate <= campaignEnd) {
      const periodEnd = addDays(currentDate, 27); // 28 days (starting from day 0)
      const endDate = periodEnd > campaignEnd ? campaignEnd : periodEnd;
      
      const split: InvoiceSplit = {
        id: Date.now().toString() + splitIndex,
        invoiceId: `${baseInvoiceId}-${String.fromCharCode(65 + splitIndex)}`,
        startDate: new Date(currentDate),
        endDate: endDate,
        amount: 0, // Will be calculated below
        notes: `28-day period ${splitIndex + 1}: ${format(currentDate, 'MMM dd')} - ${format(endDate, 'MMM dd, yyyy')}`,
        dueDate: addDays(endDate, 30), // Default to 30 days after end date
        paymentTerms: "Net 30"
      };
      
      splits.push(split);
      currentDate = addDays(currentDate, 28);
      splitIndex++;
    }
    
    // Distribute amount evenly
    const amountPerSplit = Math.round(grandTotal / splits.length);
    splits.forEach((split, index) => {
      split.amount = index === splits.length - 1 
        ? grandTotal - (amountPerSplit * (splits.length - 1)) // Last split gets remainder
        : amountPerSplit;
    });
    
    setInvoiceSplits(splits);
  };

  const addCustomSplit = () => {
    const splitIndex = invoiceSplits.length;
    const newSplit: InvoiceSplit = {
      id: Date.now().toString(),
      invoiceId: `${baseInvoiceId}-${String.fromCharCode(65 + splitIndex)}`,
      startDate: new Date(),
      endDate: new Date(),
      amount: 0,
      notes: '',
      dueDate: addDays(new Date(), 30), // Default to 30 days from today
      paymentTerms: "Net 30"
    };
    setInvoiceSplits([...invoiceSplits, newSplit]);
  };

  const updateSplit = (id: string, field: keyof InvoiceSplit, value: any) => {
    setInvoiceSplits(splits => splits.map(split => 
      split.id === id ? { ...split, [field]: value } : split
    ));
  };

  const removeSplit = (id: string) => {
    setInvoiceSplits(splits => splits.filter(split => split.id !== id));
  };

  const initializeSplitInvoice = () => {
    if (splitType === 'monthly') {
      generateMonthlySplits();
    } else if (splitType === '28days') {
      generate28DaySplits();
    } else {
      setInvoiceSplits([]);
    }
    setShowSplitInvoice(true);
  };

  // Calculate totals
  const mediaCost = selectedCampaigns.reduce((total, campaign) => total + campaign.totalCost, 0);
  
  const mediaFees = customFees
    .filter(fee => fee.appliesTo === 'media')
    .reduce((total, fee) => {
      return total + (fee.type === 'percentage' 
        ? mediaCost * (fee.value / 100)
        : fee.value
      );
    }, 0);

  const subtotal = mediaCost + mediaFees;
  
  const subtotalFees = customFees
    .filter(fee => fee.appliesTo === 'subtotal')
    .reduce((total, fee) => {
      return total + (fee.type === 'percentage' 
        ? subtotal * (fee.value / 100)
        : fee.value
      );
    }, 0);

  const beforeTotalFees = subtotal + subtotalFees;
  
  const totalFees = customFees
    .filter(fee => fee.appliesTo === 'total')
    .reduce((total, fee) => {
      return total + (fee.type === 'percentage' 
        ? beforeTotalFees * (fee.value / 100)
        : fee.value
      );
    }, 0);

  const grandTotal = beforeTotalFees + totalFees;

  // Calculate split totals
  const totalSplitAmount = invoiceSplits.reduce((total, split) => total + split.amount, 0);
  const remainingAmount = grandTotal - totalSplitAmount;

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Invoice Summary</h1>
          </div>
          <Link href="/invoice">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Invoices
            </Button>
          </Link>
        </div>

        {/* Separator */}
        <div className="border-b border-gray-200"></div>

        {/* Summary Stats */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="grid grid-cols-4 gap-6">
            <div>
              <div className="text-sm text-gray-600">Selected Campaigns</div>
              <div className="text-2xl font-bold text-gray-900">{selectedCampaigns.length}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Media Cost</div>
              <div className="text-2xl font-bold text-gray-900">MYR {mediaCost.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Impressions</div>
              <div className="text-2xl font-bold text-gray-900">
                {selectedCampaigns.reduce((total, campaign) => total + (campaign.impressions || 0), 0).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Invoice Total</div>
              <div className="text-2xl font-bold text-red-600">MYR {grandTotal.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            {/* Invoice Terms Section */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Invoice Terms</h2>
                <p className="text-sm text-gray-600 mt-1">Set payment terms and due date</p>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Payment Terms</Label>
                    <Select value={paymentTerms} onValueChange={handlePaymentTermsChange}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Due on Receipt">Due on Receipt</SelectItem>
                        <SelectItem value="Net 15">Net 15</SelectItem>
                        <SelectItem value="Net 30">Net 30</SelectItem>
                        <SelectItem value="Net 45">Net 45</SelectItem>
                        <SelectItem value="Net 60">Net 60</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Due Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full mt-1 justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dueDate ? format(dueDate, "MMM dd, yyyy") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <CalendarComponent
                          mode="single"
                          selected={dueDate}
                          onSelect={(date) => date && setDueDate(date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-blue-800">
                    <strong>Current Terms:</strong> {paymentTerms} • <strong>Due Date:</strong> {format(dueDate, "MMM dd, yyyy")}
                  </div>
                </div>
              </div>
            </div>

            {/* Campaign Details */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Campaign Breakdown</h2>
                  <p className="text-sm text-gray-600 mt-1">{selectedCampaigns.length} campaigns selected</p>
                </div>
                <Link href="/invoice/create">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <Edit className="w-4 h-4" />
                    Edit Selection
                  </Button>
                </Link>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Campaign
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Period
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Media Cost
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Impressions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CPM
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedCampaigns.map((campaign) => (
                      <tr key={campaign.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                            <div className="text-xs text-gray-500">{campaign.id} • {campaign.brand}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            MYR {campaign.totalCost.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {campaign.impressions?.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            MYR {campaign.cpm?.toFixed(2)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Custom Fees and Taxes */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Custom Fees & Taxes</h2>
                <Button onClick={addCustomFee} size="sm" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Fee
                </Button>
              </div>
              
              <div className="p-6 space-y-4">
                {customFees.map((fee, index) => (
                  <div key={fee.id} className="grid grid-cols-12 gap-4 items-end">
                    <div className="col-span-3">
                      <Label className="text-sm font-medium">Fee Name</Label>
                      <Input
                        value={fee.name}
                        onChange={(e) => updateCustomFee(fee.id, 'name', e.target.value)}
                        placeholder="Enter fee name"
                        className="mt-1"
                      />
                    </div>
                    
                    <div className="col-span-2">
                      <Label className="text-sm font-medium">Type</Label>
                      <Select 
                        value={fee.type} 
                        onValueChange={(value: 'percentage' | 'absolute') => updateCustomFee(fee.id, 'type', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage (%)</SelectItem>
                          <SelectItem value="absolute">Absolute (MYR)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="col-span-2">
                      <Label className="text-sm font-medium">Value</Label>
                      <Input
                        type="number"
                        value={fee.value}
                        onChange={(e) => updateCustomFee(fee.id, 'value', parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        className="mt-1"
                      />
                    </div>
                    
                    <div className="col-span-3">
                      <Label className="text-sm font-medium">Applies To</Label>
                      <Select 
                        value={fee.appliesTo} 
                        onValueChange={(value: 'media' | 'subtotal' | 'total') => updateCustomFee(fee.id, 'appliesTo', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="media">Media Cost</SelectItem>
                          <SelectItem value="subtotal">Subtotal</SelectItem>
                          <SelectItem value="total">Total</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="col-span-1">
                      <Label className="text-sm font-medium">Amount</Label>
                      <div className="mt-1 text-sm font-medium text-gray-900 py-2">
                        MYR {fee.type === 'percentage' 
                          ? (fee.appliesTo === 'media' ? mediaCost * (fee.value / 100) :
                             fee.appliesTo === 'subtotal' ? subtotal * (fee.value / 100) :
                             beforeTotalFees * (fee.value / 100)).toLocaleString()
                          : fee.value.toLocaleString()
                        }
                      </div>
                    </div>
                    
                    <div className="col-span-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCustomFee(fee.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                
                {customFees.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-sm">No custom fees added</div>
                    <div className="text-xs mt-1">Click "Add Fee" to include platform fees, taxes, or other charges</div>
                  </div>
                )}
              </div>
            </div>

            {/* Invoice Total Breakdown */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Invoice Total</h2>
              </div>
              
              <div className="p-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Media Cost ({selectedCampaigns.length} campaigns)</span>
                    <span className="text-sm font-medium">MYR {mediaCost.toLocaleString()}</span>
                  </div>
                  
                  {customFees.filter(fee => fee.appliesTo === 'media').map(fee => (
                    <div key={fee.id} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {fee.name} ({fee.type === 'percentage' ? `${fee.value}%` : 'Fixed Amount'})
                      </span>
                      <span className="text-sm font-medium">
                        MYR {(fee.type === 'percentage' 
                          ? mediaCost * (fee.value / 100)
                          : fee.value
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  
                  <Separator />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">Subtotal</span>
                    <span className="text-sm font-bold">MYR {subtotal.toLocaleString()}</span>
                  </div>
                  
                  {customFees.filter(fee => fee.appliesTo === 'subtotal').map(fee => (
                    <div key={fee.id} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {fee.name} ({fee.type === 'percentage' ? `${fee.value}%` : 'Fixed Amount'})
                      </span>
                      <span className="text-sm font-medium">
                        MYR {(fee.type === 'percentage' 
                          ? subtotal * (fee.value / 100)
                          : fee.value
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  
                  {customFees.filter(fee => fee.appliesTo === 'total').map(fee => (
                    <div key={fee.id} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {fee.name} ({fee.type === 'percentage' ? `${fee.value}%` : 'Fixed Amount'})
                      </span>
                      <span className="text-sm font-medium">
                        MYR {(fee.type === 'percentage' 
                          ? beforeTotalFees * (fee.value / 100)
                          : fee.value
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  
                  <Separator />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total Amount</span>
                    <span className="text-lg font-bold text-red-600">MYR {grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Saved Splits Display */}
            {savedSplits.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Invoice Splits</h2>
                  <p className="text-sm text-gray-600 mt-1">This invoice has been split into {savedSplits.length} child invoices</p>
                </div>
                
                <div className="p-6">
                  <div className="space-y-3">
                    {savedSplits.map((split, index) => (
                      <div key={split.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <div className="text-sm font-medium text-red-600">{split.invoiceId}</div>
                            <div className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">Child Invoice</div>
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            {format(split.startDate, "MMM dd, yyyy")} - {format(split.endDate, "MMM dd, yyyy")}
                          </div>
                          {split.notes && (
                            <div className="text-xs text-gray-500 mt-1">{split.notes}</div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">MYR {split.amount.toLocaleString()}</div>
                          <div className="text-xs text-gray-500 mt-1">Draft</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-800 font-medium">Original Invoice Total:</span>
                      <span className="text-blue-900 font-bold">MYR {grandTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-1">
                      <span className="text-blue-700">Split Invoices Total:</span>
                      <span className="text-blue-800 font-medium">MYR {savedSplits.reduce((total, split) => total + split.amount, 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
              {savedSplits.length === 0 ? (
                <Button 
                  variant="outline" 
                  className="flex items-center gap-2"
                  onClick={initializeSplitInvoice}
                >
                  <Split className="w-4 h-4" />
                  Split Invoice
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="flex items-center gap-2"
                  onClick={() => {
                    setSavedSplits([]);
                    setInvoiceSplits([]);
                    toast({
                      title: "Invoice Splits Removed",
                      description: "Invoice splits have been cleared",
                    });
                  }}
                >
                  <X className="w-4 h-4" />
                  Remove Splits
                </Button>
              )}
              <Link href="/invoice/final">
                <Button className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Finalize Invoice
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Split Invoice Panel */}
      {showSplitInvoice && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Split Invoice</h2>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowSplitInvoice(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="flex-1 p-4 space-y-6 overflow-y-auto">
                {/* Split Type Selection */}
                <div>
                  <Label className="text-sm font-medium">Split Type</Label>
                  <Select value={splitType} onValueChange={(value: 'monthly' | 'custom' | '28days') => setSplitType(value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="28days">28 Days</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Generate Monthly Splits Button */}
                {splitType === 'monthly' && invoiceSplits.length === 0 && (
                  <Button 
                    onClick={generateMonthlySplits}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    Generate Monthly Splits
                  </Button>
                )}

                {/* Generate 28-Day Splits Button */}
                {splitType === '28days' && invoiceSplits.length === 0 && (
                  <Button 
                    onClick={generate28DaySplits}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    Generate 28-Day Splits
                  </Button>
                )}

                {/* Add Custom Split Button */}
                {splitType === 'custom' && (
                  <Button 
                    onClick={addCustomSplit}
                    className="w-full flex items-center gap-2"
                    variant="outline"
                  >
                    <Plus className="w-4 h-4" />
                    Add Split
                  </Button>
                )}

                {/* Invoice Splits List */}
                {invoiceSplits.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">Invoice Splits</h3>
                      {splitType === 'custom' && (
                        <Button onClick={addCustomSplit} size="sm" variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {invoiceSplits.map((split, index) => (
                      <div key={split.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium text-red-600">{split.invoiceId}</div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSplit(split.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Start Date</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start text-left font-normal text-xs">
                                  <CalendarIcon className="mr-2 h-3 w-3" />
                                  {format(split.startDate, "MMM dd, yyyy")}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <CalendarComponent
                                  mode="single"
                                  selected={split.startDate}
                                  onSelect={(date) => date && updateSplit(split.id, 'startDate', date)}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          <div>
                            <Label className="text-xs">End Date</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start text-left font-normal text-xs">
                                  <CalendarIcon className="mr-2 h-3 w-3" />
                                  {format(split.endDate, "MMM dd, yyyy")}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <CalendarComponent
                                  mode="single"
                                  selected={split.endDate}
                                  onSelect={(date) => date && updateSplit(split.id, 'endDate', date)}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>

                        {/* Amount */}
                        <div>
                          <Label className="text-xs">Split Amount (MYR)</Label>
                          <Input
                            type="number"
                            value={split.amount}
                            onChange={(e) => updateSplit(split.id, 'amount', parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            className="mt-1"
                          />
                        </div>

                        {/* Due Date and Payment Terms */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Due Date</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start text-left font-normal text-xs">
                                  <CalendarIcon className="mr-2 h-3 w-3" />
                                  {split.dueDate ? format(split.dueDate, "MMM dd, yyyy") : "Select date"}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <CalendarComponent
                                  mode="single"
                                  selected={split.dueDate || undefined}
                                  onSelect={(date) => date && updateSplit(split.id, 'dueDate', date)}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          <div>
                            <Label className="text-xs">Payment Terms</Label>
                            <Select 
                              value={split.paymentTerms || "Net 30"} 
                              onValueChange={(value) => updateSplit(split.id, 'paymentTerms', value)}
                            >
                              <SelectTrigger className="w-full text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Due on Receipt">Due on Receipt</SelectItem>
                                <SelectItem value="Net 15">Net 15</SelectItem>
                                <SelectItem value="Net 30">Net 30</SelectItem>
                                <SelectItem value="Net 45">Net 45</SelectItem>
                                <SelectItem value="Net 60">Net 60</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Notes */}
                        <div>
                          <Label className="text-xs">Notes</Label>
                          <Textarea
                            value={split.notes}
                            onChange={(e) => updateSplit(split.id, 'notes', e.target.value)}
                            placeholder="Add notes for this split..."
                            className="mt-1 min-h-[60px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Split Summary */}
                {invoiceSplits.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <h3 className="text-sm font-medium">Split Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Original Total:</span>
                        <span className="font-medium">MYR {grandTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Split Total:</span>
                        <span className="font-medium">MYR {totalSplitAmount.toLocaleString()}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between">
                        <span>Remaining:</span>
                        <span className={`font-medium ${remainingAmount === 0 ? 'text-green-600' : remainingAmount > 0 ? 'text-red-600' : 'text-orange-600'}`}>
                          MYR {remainingAmount.toLocaleString()}
                        </span>
                      </div>
                      {remainingAmount !== 0 && (
                        <div className="text-xs text-gray-600">
                          {remainingAmount > 0 ? 'Amount still needs to be distributed' : 'Split amount exceeds total'}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Preview */}
                {invoiceSplits.length > 0 && (
                  <div className="border rounded-lg p-4">
                    <h3 className="text-sm font-medium mb-3">Invoice Preview</h3>
                    <div className="space-y-2">
                      {invoiceSplits.map((split) => (
                        <div key={split.id} className="flex justify-between items-center text-sm">
                          <div>
                            <div className="font-medium text-red-600">{split.invoiceId}</div>
                            <div className="text-xs text-gray-500">
                              {format(split.startDate, "MMM dd")} - {format(split.endDate, "MMM dd, yyyy")}
                            </div>
                            {split.dueDate && (
                              <div className="text-xs text-blue-600">
                                Due: {format(split.dueDate, "MMM dd, yyyy")} ({split.paymentTerms || "Net 30"})
                              </div>
                            )}
                          </div>
                          <div className="font-medium">MYR {split.amount.toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t p-4 flex justify-between gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowSplitInvoice(false)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                  disabled={invoiceSplits.length === 0 || remainingAmount !== 0}
                  onClick={() => {
                    // Save splits and close panel
                    setSavedSplits([...invoiceSplits]);
                    setShowSplitInvoice(false);
                    toast({
                      title: "Invoice Splits Saved",
                      description: `Successfully created ${invoiceSplits.length} invoice splits`,
                    });
                    console.log('Invoice splits saved:', invoiceSplits);
                  }}
                >
                  Save Splits
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}