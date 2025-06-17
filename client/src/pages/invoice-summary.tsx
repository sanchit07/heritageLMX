import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Plus, Trash2, FileText, Split } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { format } from "date-fns";
import { Link, useLocation } from "wouter";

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
  
  // Get selected campaigns from URL params or mock selection
  const selectedCampaignIds = ["CAM-002", "CAM-004", "CAM-006"]; // Mock selected campaigns
  const selectedCampaigns = mockCampaigns.filter(c => selectedCampaignIds.includes(c.id));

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

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Invoice Summary</h1>
          </div>
          <Link href="/invoice/create">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Campaign Selection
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
            {/* Campaign Details */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Campaign Breakdown</h2>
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

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
              <Button variant="outline" className="flex items-center gap-2">
                <Split className="w-4 h-4" />
                Split Invoice
              </Button>
              <Button className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Finalize Invoice
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}