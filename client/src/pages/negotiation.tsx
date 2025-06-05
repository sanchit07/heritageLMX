import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Search, Send, Plus, Settings, HelpCircle, X } from "lucide-react";
import { useLocation } from "wouter";

export default function NegotiationPage() {
  const [, setLocation] = useLocation();
  const [chatMessage, setChatMessage] = useState("");
  const [selectedRateCard, setSelectedRateCard] = useState("4-week");
  const [showCustomFees, setShowCustomFees] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [discountLevel, setDiscountLevel] = useState("inventory");
  const [campaignDiscount, setCampaignDiscount] = useState("");
  
  // Column visibility settings
  const [visibleColumns, setVisibleColumns] = useState({
    totalAdPlays: true,
    adPlaysPerDay: false,
    sovPercent: false,
    rateCard4Week: true,
    rateCardDiscount: true,
    mediaCost: true,
    subTotal: true,
    discount: true,
    proposedPrice: true,
    negotiationStatus: true
  });

  // Custom fees state
  const [customFees, setCustomFees] = useState([
    { name: "Media Fee I", percentage: 10, chargedOn: "Media Cost", invoiced: true },
    { name: "VAT", percentage: 5, chargedOn: "Sub Total", invoiced: true },
    { name: "SST", percentage: 15.30, chargedOn: "Sub Total", invoiced: true },
    { name: "Discount", percentage: -12, chargedOn: "Net Total", invoiced: false }
  ]);

  const inventoryData = [
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022",
      totalAdPlays: "28,560",
      adPlaysPerDay: "4,080",
      sovPercent: "15%",
      rateCard4Week: "MYR 800.00",
      rateCardDiscount: "MYR 640.00",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      discount: "",
      proposedPrice: "MYR 500.00",
      status: "Pending",
      type: "digital"
    },
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor", 
      dates: "Jul 25, 2022 - Jul 31, 2022",
      totalAdPlays: "28,560",
      adPlaysPerDay: "4,080",
      sovPercent: "15%",
      rateCard4Week: "MYR 800.00",
      rateCardDiscount: "MYR 640.00",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      discount: "",
      proposedPrice: "MYR 500.00",
      status: "Pending",
      type: "digital"
    },
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022", 
      totalAdPlays: "28,560",
      adPlaysPerDay: "4,080",
      sovPercent: "15%",
      rateCard4Week: "MYR 800.00",
      rateCardDiscount: "MYR 640.00",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      discount: "",
      proposedPrice: "MYR 500.00",
      status: "Pending",
      type: "digital"
    },
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA", 
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022",
      totalAdPlays: "28,560",
      adPlaysPerDay: "4,080",
      sovPercent: "15%",
      rateCard4Week: "MYR 800.00",
      rateCardDiscount: "MYR 640.00",
      mediaCost: "MYR 500.00",
      subTotal: "MYR 500.00",
      discount: "",
      proposedPrice: "MYR 500.00",
      status: "Pending",
      type: "digital"
    }
  ];

  const applyBulkDiscount = (assetType: string) => {
    const discount = assetType === "digital" ? 20 : 15;
    // Logic to apply discount to all items of specified type
    console.log(`Applying ${discount}% discount to ${assetType} assets`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">Negotiation</h1>
          </div>
          <Button
            onClick={() => setLocation("/campaigns")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="mt-2">
          <span className="text-sm text-gray-600">Campaign 254</span>
        </div>
      </div>

      <div className="flex h-screen">
        {/* Main Content */}
        <div className="flex-1 p-6">

          {/* Discount Controls */}
          <div className="mb-4 bg-white rounded-lg p-4 border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div>
                  <Label className="text-sm font-medium">Discount Level:</Label>
                  <Select value={discountLevel} onValueChange={setDiscountLevel}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="campaign">Campaign</SelectItem>
                      <SelectItem value="inventory">Inventory</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium">Rate Card:</Label>
                  <Select value={selectedRateCard} onValueChange={setSelectedRateCard}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4-week">4 Week Rate Card</SelectItem>
                      <SelectItem value="monthly">Monthly Rate Card</SelectItem>
                      <SelectItem value="custom">Custom Rate Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {discountLevel === "campaign" && (
                  <Button onClick={() => setShowCustomFees(true)} className="bg-red-600 hover:bg-red-700 text-white">
                    Add/Edit Custom Fees
                  </Button>
                )}
                <div className="flex items-center space-x-2">
                  <Button onClick={() => applyBulkDiscount("digital")} size="sm" variant="outline">
                    Digital 20% Off
                  </Button>
                  <Button onClick={() => applyBulkDiscount("static")} size="sm" variant="outline">
                    Static 15% Off
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative flex items-center">
              <Input
                placeholder="Search Inventories"
                className="pr-20"
              />
              <div className="absolute right-2 flex items-center space-x-2">
                <Button size="sm" variant="ghost">
                  <Search className="w-4 h-4" />
                </Button>
                <Dialog open={showSettings} onOpenChange={setShowSettings}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="ghost">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Column Settings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {Object.entries(visibleColumns).map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={key}
                            checked={value}
                            onCheckedChange={(checked) =>
                              setVisibleColumns(prev => ({ ...prev, [key]: !!checked }))
                            }
                          />
                          <Label htmlFor={key} className="text-sm">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
                <Button size="sm" variant="ghost">
                  <HelpCircle className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inventory Image</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start/End Date</th>
                    {visibleColumns.totalAdPlays && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Ad Plays</th>}
                    {visibleColumns.adPlaysPerDay && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Plays/Day</th>}
                    {visibleColumns.sovPercent && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SOV %</th>}
                    {visibleColumns.rateCard4Week && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">4 Week Rate Card</th>}
                    {visibleColumns.rateCardDiscount && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">4 Week Discount</th>}
                    {visibleColumns.mediaCost && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Media Cost</th>}
                    {visibleColumns.subTotal && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sub-Total</th>}
                    {visibleColumns.discount && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>}
                    {visibleColumns.proposedPrice && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proposed Price</th>}
                    {visibleColumns.negotiationStatus && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Negotiation Status</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventoryData.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-4">
                        <div className="flex items-center">
                          <div className="w-16 h-12 bg-blue-900 rounded flex items-center justify-center">
                            <span className="text-white text-xs font-bold">{item.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium">{item.siteName}</div>
                        <div className="text-sm text-gray-500">{item.location}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">{item.dates}</td>
                      {visibleColumns.totalAdPlays && <td className="px-4 py-4 text-sm text-gray-900">{item.totalAdPlays}</td>}
                      {visibleColumns.adPlaysPerDay && <td className="px-4 py-4 text-sm text-gray-900">{item.adPlaysPerDay}</td>}
                      {visibleColumns.sovPercent && <td className="px-4 py-4 text-sm text-gray-900">{item.sovPercent}</td>}
                      {visibleColumns.rateCard4Week && <td className="px-4 py-4 text-sm text-gray-900">{item.rateCard4Week}</td>}
                      {visibleColumns.rateCardDiscount && <td className="px-4 py-4 text-sm text-gray-900">{item.rateCardDiscount}</td>}
                      {visibleColumns.mediaCost && <td className="px-4 py-4 text-sm text-gray-900">{item.mediaCost}</td>}
                      {visibleColumns.subTotal && <td className="px-4 py-4 text-sm text-gray-900">{item.subTotal}</td>}
                      {visibleColumns.discount && (
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-2">
                            <Input
                              type="text"
                              placeholder="Amount or %"
                              value={item.discount}
                              className="w-24 text-sm"
                            />
                            <Select>
                              <SelectTrigger className="w-16">
                                <SelectValue placeholder="%" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="percent">%</SelectItem>
                                <SelectItem value="amount">$</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </td>
                      )}
                      {visibleColumns.proposedPrice && (
                        <td className="px-4 py-4">
                          <Input
                            type="text"
                            value={item.proposedPrice}
                            className="w-32 text-sm"
                          />
                        </td>
                      )}
                      {visibleColumns.negotiationStatus && (
                        <td className="px-4 py-4">
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                            {item.status}
                          </Badge>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Chat & Stats */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          {/* Stats Section */}
          <div className="p-4 border-b">
            <div className="mb-4">
              <div className="text-sm text-gray-600">Spots / Hour</div>
              <div className="text-2xl font-bold">240</div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs text-gray-500">Daily Ad Plays</div>
                <div className="font-semibold">19,887</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Total Ad Plays</div>
                <div className="font-semibold">132,209</div>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center text-sm text-gray-600 mb-2">
                <HelpCircle className="w-4 h-4 mr-1" />
                Preferred Price
              </div>
              <div className="text-2xl font-bold">500</div>
              <div className="text-xs text-gray-500 mb-2">
                Provide preferred price against current Sub-Total.
                Prices have the potential to be negotiated.
                Let us know the budget you want & our sales
                guys will get back with the best deals we can offer.
              </div>
              <div className="bg-green-100 rounded p-2 text-center">
                <div className="text-xs text-gray-600">Current Sub-Total Price</div>
                <div className="font-bold">MYR 500</div>
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Chat History</h3>
            </div>
            
            <div className="flex-1 p-4 space-y-4">
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t">
              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Write Your Message"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1"
                />
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Custom Fees Dialog */}
        <Dialog open={showCustomFees} onOpenChange={setShowCustomFees}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Custom Fees</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Negotiation Summary */}
              <div className="bg-blue-50 rounded-lg p-6">
                <div className="grid grid-cols-3 gap-8">
                  <div>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="font-medium">Media Cost</span>
                        <div className="text-right">
                          <div className="font-semibold">MYR 1,000.00</div>
                          <div className="font-semibold">MYR 1,000.00</div>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Custom Fee</span>
                        <span>0%</span>
                        <span>MYR 0.00</span>
                        <span>MYR 0.00</span>
                      </div>
                      
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-medium">Sub Total</span>
                        <div className="text-right">
                          <div className="font-semibold">MYR 1,000.00</div>
                          <div className="font-semibold">MYR 1,000.00</div>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Custom Fee 2</span>
                        <span>0%</span>
                        <span>MYR 0.00</span>
                        <span>MYR 0.00</span>
                      </div>
                      
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-medium">Gross Total</span>
                        <div className="text-right">
                          <div className="font-semibold">MYR 1,000.00</div>
                          <div className="font-semibold">MYR 1,000.00</div>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Platform Fee</span>
                        <span>4%</span>
                        <span>MYR 0.00</span>
                        <span>MYR 0.00</span>
                      </div>
                      
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-medium">Nett Total</span>
                        <div className="text-right">
                          <div className="font-semibold">MYR 1,040.00</div>
                          <div className="font-semibold">MYR 1,040.00</div>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>SST</span>
                        <span>2%</span>
                        <span>MYR 0.00</span>
                        <span>MYR 0.00</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-span-2">
                    <div className="text-right mb-4">
                      <div className="grid grid-cols-2 gap-4 text-sm font-medium text-gray-600">
                        <div>Current Price</div>
                        <div>Preferred Price</div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="text-sm text-gray-600">Payment Terms</div>
                      <div className="text-sm">Payment to be cleared within 45 days of the invoice prepared date</div>
                      
                      <div className="bg-gray-100 rounded-lg p-4 text-center">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold">Grand Total</span>
                          <div className="flex space-x-8">
                            <span className="font-bold text-lg">MYR 1,060.00</span>
                            <span className="font-bold text-lg">MYR 1,060.00</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom Fees Table */}
              <div className="bg-white border rounded-lg">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="font-semibold">Custom Fees</h3>
                  <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                    Add
                  </Button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Fee Name</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Percentage</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Charged on</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Invoiced (?)</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Preview</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customFees.map((fee, index) => (
                        <tr key={index} className="border-b">
                          <td className="px-4 py-3">
                            <Input value={fee.name} className="text-sm" readOnly />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              <Input value={fee.percentage.toString()} className="w-16 text-sm" readOnly />
                              <span className="ml-2 text-red-500">%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Select value={fee.chargedOn}>
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Media Cost">Media Cost</SelectItem>
                                <SelectItem value="Sub Total">Sub Total</SelectItem>
                                <SelectItem value="Gross Total">Gross Total</SelectItem>
                                <SelectItem value="Net Total">Net Total</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-4 py-3">
                            <Checkbox checked={fee.invoiced} />
                          </td>
                          <td className="px-4 py-3">
                            <Button size="sm" variant="ghost" className="text-red-500">
                              <X className="w-4 h-4" />
                            </Button>
                          </td>
                          <td className="px-4 py-3">
                            <Select>
                              <SelectTrigger className="w-20">
                                <SelectValue placeholder="Preview" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="preview">Preview</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="p-4 border-t text-sm text-gray-600">
                  Fees created below will be applied on your proposals and programmatic campaigns. You can change them on campaign level if required.
                </div>
                
                <div className="p-4 border-t flex justify-end">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    Update
                  </Button>
                </div>
              </div>
              
              <div className="text-center text-sm text-gray-600">
                Your proposal will be adjusted based on the preferred price you provided.
              </div>
              
              <div className="flex justify-end">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}