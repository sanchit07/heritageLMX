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
import { useToast } from "@/hooks/use-toast";

export default function NegotiationPage() {
  const [, setLocation] = useLocation();
  const [chatMessage, setChatMessage] = useState("");
  const { toast } = useToast();
  const [selectedRateCard, setSelectedRateCard] = useState("4-week");
  const [selectedSOV, setSelectedSOV] = useState("10");
  const [showCustomFees, setShowCustomFees] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [bulkCurrentPrice, setBulkCurrentPrice] = useState("");
  const [bulkDiscountValue, setBulkDiscountValue] = useState("");
  const [bulkDiscountType, setBulkDiscountType] = useState("percent");
  const [bulkProposedPrice, setBulkProposedPrice] = useState("");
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

  // Current prices state for editable fields
  const [currentPrices, setCurrentPrices] = useState<{ [key: number]: string }>({
    0: "850.00",
    1: "920.00", 
    2: "780.00",
    3: "890.00"
  });

  // Discount values state
  const [discountValues, setDiscountValues] = useState<{ [key: number]: string }>({
    0: "",
    1: "",
    2: "",
    3: ""
  });

  // Proposed prices state
  const [proposedPrices, setProposedPrices] = useState<{ [key: number]: string }>({
    0: "500.00",
    1: "500.00",
    2: "500.00",
    3: "500.00"
  });

  // Discount types state (percentage or amount)
  const [discountTypes, setDiscountTypes] = useState<{ [key: number]: string }>({
    0: "percent",
    1: "percent",
    2: "percent",
    3: "percent"
  });

  // Calculate rate card values based on SOV percentage
  const calculateRateCardValues = (basePrice: number, sovPercent: number) => {
    const rateCardValue = basePrice * (sovPercent / 100);
    const discountValue = rateCardValue * 0.8; // 20% discount on rate card
    return {
      rateCard: rateCardValue.toFixed(2),
      discount: discountValue.toFixed(2)
    };
  };

  const inventoryData = [
    {
      id: "18 secs",
      siteName: "INTAN DAMANSARA",
      location: "Selangor",
      dates: "Jul 25, 2022 - Jul 31, 2022",
      currentPrice: "MYR 850.00",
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
      currentPrice: "MYR 920.00",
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
      currentPrice: "MYR 780.00", 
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
      currentPrice: "MYR 890.00",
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
    
    // Apply discount to all inventory items
    const newDiscountValues: { [key: number]: string } = {};
    const newDiscountTypes: { [key: number]: string } = {};
    
    inventoryData.forEach((_, index) => {
      newDiscountValues[index] = discount.toString();
      newDiscountTypes[index] = "percent";
    });
    
    setDiscountValues(newDiscountValues);
    setDiscountTypes(newDiscountTypes);
    
    // Trigger calculation for all items
    setTimeout(() => {
      inventoryData.forEach((_, index) => {
        calculateProposedPrice(index, undefined, discount.toString(), "percent");
      });
    }, 0);
  };

  const removeCustomFee = (index: number) => {
    setCustomFees(prevFees => prevFees.filter((_, i) => i !== index));
  };

  const addCustomFee = () => {
    const newFee = {
      name: "New Fee",
      percentage: 0,
      chargedOn: "Media Cost",
      invoiced: false
    };
    setCustomFees(prevFees => [...prevFees, newFee]);
  };

  const saveCustomFees = () => {
    // Save custom fees functionality
    toast({
      title: "Success",
      description: "Custom fees have been saved successfully.",
    });
    setShowCustomFees(false);
  };

  const saveNegotiation = () => {
    // Save negotiation and navigate to review page
    toast({
      title: "Success",
      description: "Negotiation saved successfully.",
    });
    setShowSummary(false);
    setLocation("/campaigns/review/254");
  };

  const calculateTotals = () => {
    // Calculate summary totals
    const mediaCost = Object.values(currentPrices).reduce((sum, price) => sum + parseFloat(price || "0"), 0);
    const customFeeTotal = customFees.reduce((sum, fee) => sum + (mediaCost * fee.percentage / 100), 0);
    const subTotal = mediaCost;
    const grossTotal = mediaCost + customFeeTotal;
    const netTotal = grossTotal;
    
    return {
      mediaCost: mediaCost.toFixed(2),
      subTotal: subTotal.toFixed(2),
      grossTotal: grossTotal.toFixed(2),
      netTotal: netTotal.toFixed(2),
      grandTotal: netTotal.toFixed(2)
    };
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedItems(inventoryData.map((_, index) => index));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (index: number, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => [...prev, index]);
    } else {
      setSelectedItems(prev => prev.filter(i => i !== index));
      setSelectAll(false);
    }
  };

  const calculateBulkProposedPrice = (currentPrice: string, discountValue: string, discountType: string) => {
    if (!currentPrice || !discountValue) return "";
    
    const current = parseFloat(currentPrice);
    const discount = parseFloat(discountValue);
    
    if (isNaN(current) || isNaN(discount)) return "";
    
    let proposedPrice;
    if (discountType === "percent") {
      proposedPrice = current - (current * discount / 100);
    } else {
      proposedPrice = current - discount;
    }
    
    return proposedPrice > 0 ? proposedPrice.toFixed(2) : "0.00";
  };

  const applyBulkChanges = () => {
    selectedItems.forEach(index => {
      let finalCurrentPrice = bulkCurrentPrice;
      let finalDiscountValue = bulkDiscountValue;
      let finalProposedPrice = bulkProposedPrice;
      
      // If current price and discount are provided, auto-calculate proposed price
      if (bulkCurrentPrice && bulkDiscountValue && !bulkProposedPrice) {
        finalProposedPrice = calculateBulkProposedPrice(bulkCurrentPrice, bulkDiscountValue, bulkDiscountType);
      }
      
      if (finalCurrentPrice) {
        setCurrentPrices(prev => ({
          ...prev,
          [index]: finalCurrentPrice
        }));
      }
      
      if (finalDiscountValue) {
        setDiscountValues(prev => ({
          ...prev,
          [index]: finalDiscountValue
        }));
        setDiscountTypes(prev => ({
          ...prev,
          [index]: bulkDiscountType
        }));
      }
      
      if (finalProposedPrice) {
        setProposedPrices(prev => ({
          ...prev,
          [index]: finalProposedPrice
        }));
      }
    });
    
    // Reset bulk edit form
    setBulkCurrentPrice("");
    setBulkDiscountValue("");
    setBulkProposedPrice("");
    setShowBulkEdit(false);
    setSelectedItems([]);
    setSelectAll(false);
    
    toast({
      title: "Success",
      description: `Updated ${selectedItems.length} inventory items.`,
    });
  };

  const handleCurrentPriceChange = (index: number, value: string) => {
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '');
    // Prevent multiple decimal points
    const parts = numericValue.split('.');
    const formattedValue = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : numericValue;
    
    setCurrentPrices(prev => ({
      ...prev,
      [index]: formattedValue
    }));
    
    // Calculate proposed price when current price changes
    setTimeout(() => calculateProposedPrice(index, formattedValue), 0);
  };

  const handleDiscountChange = (index: number, value: string) => {
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '');
    // Prevent multiple decimal points
    const parts = numericValue.split('.');
    const formattedValue = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : numericValue;
    
    setDiscountValues(prev => ({
      ...prev,
      [index]: formattedValue
    }));
    
    // Calculate proposed price when discount changes
    setTimeout(() => calculateProposedPrice(index, undefined, formattedValue), 0);
  };

  const handleDiscountTypeChange = (index: number, type: string) => {
    setDiscountTypes(prev => ({
      ...prev,
      [index]: type
    }));
    
    // Recalculate proposed price when discount type changes
    setTimeout(() => calculateProposedPrice(index, undefined, undefined, type), 0);
  };

  const calculateProposedPrice = (index: number, currentPrice?: string, discount?: string, discountType?: string) => {
    const currentPriceValue = parseFloat(currentPrice || currentPrices[index] || "0");
    const discountValue = parseFloat(discount || discountValues[index] || "0");
    const type = discountType || discountTypes[index] || "percent";
    
    if (currentPriceValue > 0 && discountValue > 0) {
      let proposedPrice: number;
      
      if (type === "percent") {
        // Percentage discount: Proposed Price = Current Price - (Current Price * Discount / 100)
        proposedPrice = currentPriceValue - (currentPriceValue * discountValue / 100);
      } else {
        // Absolute discount: Proposed Price = Current Price - Discount
        proposedPrice = currentPriceValue - discountValue;
      }
      
      // Ensure proposed price is not negative
      proposedPrice = Math.max(0, proposedPrice);
      
      setProposedPrices(prev => ({
        ...prev,
        [index]: proposedPrice.toFixed(2)
      }));
    }
  };

  const handleProposedPriceChange = (index: number, value: string) => {
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '');
    // Prevent multiple decimal points
    const parts = numericValue.split('.');
    const formattedValue = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : numericValue;
    
    setProposedPrices(prev => ({
      ...prev,
      [index]: formattedValue
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">Negotiation</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setShowSummary(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
            >
              Save
            </Button>
            <Button
              onClick={() => setLocation("/campaigns")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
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
                
                {selectedRateCard === "4-week" && (
                  <div>
                    <Label className="text-sm font-medium">SOV %:</Label>
                    <Select value={selectedSOV} onValueChange={setSelectedSOV}>
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2.5">2.5%</SelectItem>
                        <SelectItem value="5">5%</SelectItem>
                        <SelectItem value="10">10%</SelectItem>
                        <SelectItem value="15">15%</SelectItem>
                        <SelectItem value="20">20%</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="flex flex-col">
                  <Button onClick={() => setShowCustomFees(true)} className="bg-red-600 hover:bg-red-700 text-white">
                    Add/Edit Custom Fees
                  </Button>
                  <p className="text-xs text-gray-500 mt-1">Update cost on campaign level</p>
                </div>
                <div className="flex items-center space-x-2">
                  {selectedItems.length > 0 && (
                    <Button 
                      onClick={() => setShowBulkEdit(true)}
                      size="sm" 
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Bulk Edit ({selectedItems.length})
                    </Button>
                  )}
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

              </div>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      <Checkbox
                        checked={selectAll}
                        onCheckedChange={handleSelectAll}
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inventory Image</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start/End Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Price</th>
                    {visibleColumns.totalAdPlays && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Ad Plays</th>}
                    {visibleColumns.adPlaysPerDay && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Plays/Day</th>}
                    {visibleColumns.sovPercent && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SOV %</th>}
                    {visibleColumns.rateCard4Week && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">4 Week Rate Card</th>}
                    {visibleColumns.rateCardDiscount && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">4 Week Discount</th>}
                    {visibleColumns.mediaCost && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Media Cost</th>}
                    {visibleColumns.subTotal && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sub-Total</th>}
                    {visibleColumns.discount && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>}
                    {visibleColumns.proposedPrice && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proposed Price</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventoryData.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-4">
                        <Checkbox
                          checked={selectedItems.includes(index)}
                          onCheckedChange={(checked) => handleSelectItem(index, !!checked)}
                        />
                      </td>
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
                      <td className="px-4 py-4">
                        <Input
                          type="text"
                          value={currentPrices[index] || "0.00"}
                          onChange={(e) => handleCurrentPriceChange(index, e.target.value)}
                          className="w-32 text-sm"
                          placeholder="Enter price"
                        />
                      </td>
                      {visibleColumns.totalAdPlays && <td className="px-4 py-4 text-sm text-gray-900">{item.totalAdPlays}</td>}
                      {visibleColumns.adPlaysPerDay && <td className="px-4 py-4 text-sm text-gray-900">{item.adPlaysPerDay}</td>}
                      {visibleColumns.sovPercent && <td className="px-4 py-4 text-sm text-gray-900">{item.sovPercent}</td>}
                      {visibleColumns.rateCard4Week && (
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {selectedRateCard === "4-week" 
                            ? `MYR ${calculateRateCardValues(parseFloat(currentPrices[index] || "0"), parseFloat(selectedSOV)).rateCard}`
                            : item.rateCard4Week
                          }
                        </td>
                      )}
                      {visibleColumns.rateCardDiscount && (
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {selectedRateCard === "4-week" 
                            ? `MYR ${calculateRateCardValues(parseFloat(currentPrices[index] || "0"), parseFloat(selectedSOV)).discount}`
                            : item.rateCardDiscount
                          }
                        </td>
                      )}
                      {visibleColumns.mediaCost && <td className="px-4 py-4 text-sm text-gray-900">{item.mediaCost}</td>}
                      {visibleColumns.subTotal && <td className="px-4 py-4 text-sm text-gray-900">{item.subTotal}</td>}
                      {visibleColumns.discount && (
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-2">
                            <Input
                              type="text"
                              placeholder="Amount or %"
                              value={discountValues[index] || ""}
                              onChange={(e) => handleDiscountChange(index, e.target.value)}
                              className="w-24 text-sm"
                            />
                            <Select 
                              value={discountTypes[index]} 
                              onValueChange={(value) => handleDiscountTypeChange(index, value)}
                            >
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
                            value={proposedPrices[index] || ""}
                            onChange={(e) => handleProposedPriceChange(index, e.target.value)}
                            className="w-32 text-sm"
                            placeholder="Enter proposed price"
                          />
                        </td>
                      )}

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Summary Side Panel */}
        {showSummary && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
            <div className="absolute right-0 top-0 h-full w-[500px] bg-white shadow-xl">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="text-lg font-semibold">Negotiation Summary</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowSummary(false)}
                    className="text-red-600"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back
                  </Button>
                </div>

                {/* Content */}
                <div className="flex-1 p-4 overflow-y-auto">
                  <div className="space-y-4">
                    {/* Price Comparison Header */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <h3 className="font-medium text-gray-700">Current Price</h3>
                      </div>
                      <div className="text-center">
                        <h3 className="font-medium text-gray-700">Proposed Price</h3>
                      </div>
                    </div>

                    {/* Media Cost */}
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Media Cost</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">MYR {calculateTotals().mediaCost}</div>
                        <div className="text-center">MYR {calculateTotals().mediaCost}</div>
                      </div>
                      {customFees.filter(fee => fee.chargedOn === "Media Cost").map((fee, index) => (
                        <div key={index} className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-gray-600">{fee.name} - {fee.percentage}%</span>
                          <div className="grid grid-cols-2 gap-4 w-48">
                            <div className="text-center">MYR 0.00</div>
                            <div className="text-center">MYR 0.00</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Sub Total */}
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Sub Total</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">MYR {calculateTotals().subTotal}</div>
                        <div className="text-center">MYR {calculateTotals().subTotal}</div>
                      </div>
                      {customFees.filter(fee => fee.chargedOn === "Sub Total").map((fee, index) => (
                        <div key={index} className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-gray-600">{fee.name} - {fee.percentage}%</span>
                          <div className="grid grid-cols-2 gap-4 w-48">
                            <div className="text-center">MYR 0.00</div>
                            <div className="text-center">MYR 0.00</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Gross Total */}
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Gross Total</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">MYR {calculateTotals().grossTotal}</div>
                        <div className="text-center">MYR {calculateTotals().grossTotal}</div>
                      </div>
                      {customFees.filter(fee => fee.chargedOn === "Gross Total").map((fee, index) => (
                        <div key={index} className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-gray-600">{fee.name} - {fee.percentage}%</span>
                          <div className="grid grid-cols-2 gap-4 w-48">
                            <div className="text-center">MYR 0.00</div>
                            <div className="text-center">MYR 0.00</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Net Total */}
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Nett Total</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">MYR {calculateTotals().netTotal}</div>
                        <div className="text-center">MYR {calculateTotals().netTotal}</div>
                      </div>
                      {customFees.filter(fee => fee.chargedOn === "Net Total").map((fee, index) => (
                        <div key={index} className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-gray-600">{fee.name} - {fee.percentage}%</span>
                          <div className="grid grid-cols-2 gap-4 w-48">
                            <div className="text-center">MYR 0.00</div>
                            <div className="text-center">MYR 0.00</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Payment Terms */}
                    <div className="bg-gray-50 p-3 rounded">
                      <h3 className="font-medium mb-2">Payment Terms</h3>
                      <p className="text-sm text-gray-600">
                        Payment to be cleared within 45 days of the invoice prepared date
                      </p>
                    </div>

                    {/* Grand Total */}
                    <div className="bg-blue-100 p-3 rounded border border-blue-200">
                      <div className="flex justify-between items-center">
                        <span className="font-bold">Grand Total</span>
                        <div className="grid grid-cols-2 gap-4 w-48">
                          <div className="text-center font-bold">MYR {calculateTotals().grandTotal}</div>
                          <div className="text-center font-bold">MYR {calculateTotals().grandTotal}</div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Note */}
                    <div className="text-xs text-gray-500 text-center mt-4">
                      Your proposal will be adjusted based on the preferred price you provided. Custom fees can't be edited after proposal is sent to advertiser.
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t p-4 flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowSummary(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={saveNegotiation}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Edit Dialog */}
        <Dialog open={showBulkEdit} onOpenChange={setShowBulkEdit}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Bulk Edit ({selectedItems.length} items)</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Current Price</Label>
                <Input
                  type="text"
                  value={bulkCurrentPrice}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9.]/g, '');
                    setBulkCurrentPrice(value);
                    // Auto-calculate proposed price if discount is present
                    if (value && bulkDiscountValue) {
                      const calculated = calculateBulkProposedPrice(value, bulkDiscountValue, bulkDiscountType);
                      setBulkProposedPrice(calculated);
                    }
                  }}
                  placeholder="Enter new current price"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label className="text-sm font-medium">Discount</Label>
                <div className="flex space-x-2 mt-1">
                  <Input
                    type="text"
                    value={bulkDiscountValue}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9.]/g, '');
                      setBulkDiscountValue(value);
                      // Auto-calculate proposed price if current price is present
                      if (bulkCurrentPrice && value) {
                        const calculated = calculateBulkProposedPrice(bulkCurrentPrice, value, bulkDiscountType);
                        setBulkProposedPrice(calculated);
                      }
                    }}
                    placeholder="Amount or %"
                    className="flex-1"
                  />
                  <Select value={bulkDiscountType} onValueChange={(value) => {
                    setBulkDiscountType(value);
                    // Auto-calculate proposed price when discount type changes
                    if (bulkCurrentPrice && bulkDiscountValue) {
                      const calculated = calculateBulkProposedPrice(bulkCurrentPrice, bulkDiscountValue, value);
                      setBulkProposedPrice(calculated);
                    }
                  }}>
                    <SelectTrigger className="w-16">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percent">%</SelectItem>
                      <SelectItem value="amount">$</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Proposed Price (Auto-calculated)</Label>
                <Input
                  type="text"
                  value={bulkProposedPrice}
                  onChange={(e) => setBulkProposedPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="Auto-calculated or enter manually"
                  className="mt-1 bg-gray-50"
                />
              </div>
              
              <div className="text-xs text-gray-500">
                Leave fields empty to keep existing values unchanged.
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setShowBulkEdit(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={applyBulkChanges}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Apply Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Custom Fees Dialog */}
        <Dialog open={showCustomFees} onOpenChange={setShowCustomFees}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Custom Fees</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">

              {/* Custom Fees Table */}
              <div className="bg-white border rounded-lg">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="font-semibold">Manage Custom Fees of Proposal</h3>
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700 text-white"
                    onClick={addCustomFee}
                  >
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
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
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
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-red-500"
                              onClick={() => removeCustomFee(index)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                


              </div>
              
              <div className="text-center text-sm text-gray-600">
                Your proposal will be adjusted based on the preferred price you provided.
              </div>
              
              <div className="flex justify-end">
                <Button onClick={saveCustomFees} className="bg-red-600 hover:bg-red-700 text-white">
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