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
import { ViewButton } from "@/components/view-button";

export default function NegotiationPage() {
  const [, setLocation] = useLocation();
  const [chatMessage, setChatMessage] = useState("");
  const { toast } = useToast();
  const [selectedRateCard, setSelectedRateCard] = useState("monthly");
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
  const [paymentTerms, setPaymentTerms] = useState("Payment to be cleared within 45 days of the invoice prepared date");
  const [isEditingPaymentTerms, setIsEditingPaymentTerms] = useState(false);
  
  // Column visibility settings for new structure
  const [visibleColumns, setVisibleColumns] = useState({
    monthlyRateCard: true,
    discountedMonthlyRateCard: true,
    sov: true,
    adPlays: true,
    scheduleRateCard: true,
    discount: true,
    discountedScheduleRateCard: true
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

  // Discount values state with 20% default
  const [discountValues, setDiscountValues] = useState<{ [key: number]: string }>({
    0: "20",
    1: "20",
    2: "20",
    3: "20"
  });

  // Proposed prices state
  const [proposedPrices, setProposedPrices] = useState<{ [key: number]: string }>({
    0: "500.00",
    1: "500.00",
    2: "500.00",
    3: "500.00"
  });

  // Ad Plays values state
  const [adPlaysValues, setAdPlaysValues] = useState<{ [key: number]: string }>({});

  // Discount types state (percentage or amount)
  const [discountTypes, setDiscountTypes] = useState<{ [key: number]: string }>({
    0: "percent",
    1: "percent",
    2: "percent",
    3: "percent"
  });

  // Bonus types state
  const [bonusTypes, setBonusTypes] = useState<{ [key: number]: string }>({
    0: "SAB",
    1: "GB", 
    2: "None",
    3: "SAB",
    4: "GB"
  });

  // Helper function to get SOV based on bonus type
  const getSOVForBonus = (bonusType: string, index: number) => {
    if (bonusType === "SAB") {
      return "NA";
    }
    // For GB and None, return fixed percentages
    const defaultSOVs = ["10%", "15%", "20%", "10%", "15%"];
    return defaultSOVs[index] || "10%";
  };

  // Helper function to get Ad Plays based on bonus type
  const getAdPlaysForBonus = (bonusType: string, index: number) => {
    if (bonusType === "SAB") {
      // Return range for SAB
      const ranges = ["500-1000", "600-1200", "400-800", "500-1000", "600-1200"];
      return ranges[index] || "500-1000";
    }
    // For GB and None, return absolute values
    const absoluteValues = [2400, 3600, 1800, 2400, 3600];
    return absoluteValues[index]?.toString() || "2400";
  };

  // Handle bonus type change
  const handleBonusTypeChange = (index: number, bonusType: string) => {
    setBonusTypes(prev => ({
      ...prev,
      [index]: bonusType
    }));
    
    // Update ad plays based on bonus type
    const newAdPlays = getAdPlaysForBonus(bonusType, index);
    setAdPlaysValues(prev => ({
      ...prev,
      [index]: newAdPlays
    }));
  };

  // Inventory data for ViewButton
  const inventoriesForView = [
    {
      id: "inv1",
      name: "Billboard - 5th Avenue Premium",
      location: { 
        lat: 40.7614, 
        lng: -73.9776, 
        address: "5th Avenue & 42nd Street" 
      },
      type: "billboard",
      cpm: 42.50,
      mediaOwner: "ClearChannel Outdoor",
      format: "traditional",
      venueType: "street",
      status: 'available' as const
    },
    {
      id: "inv2",
      name: "Digital Display - Times Square",
      location: { 
        lat: 40.7589, 
        lng: -73.9851, 
        address: "1 Times Square" 
      },
      type: "digital",
      cpm: 65.0,
      mediaOwner: "JCDecaux",
      format: "video",
      venueType: "outdoor",
      status: 'available' as const
    },
    {
      id: "inv3",
      name: "Transit Bus #421 - Routes 5-9",
      location: { 
        lat: 40.7309, 
        lng: -73.9872, 
        address: "Metro Transit Center" 
      },
      type: "transit",
      cpm: 18.75,
      mediaOwner: "Transit Media Inc",
      format: "bus-side",
      venueType: "transit",
      status: 'available' as const
    }
  ];

  // Sample inventory data
  const inventoryData = [
    {
      id: 1,
      name: "Digital Billboard Alpha",
      dates: "Jul 25 - Jul 31, 2022",
      sov: "10%",
      adPlays: 2400,
      weeklyRateCard: "3,500",
      monthlyRateCard: "12,000",
      discountedMonthlyRateCard: "9,600"
    },
    {
      id: 2,
      name: "Digital Billboard Gamma",
      dates: "Aug 01 - Aug 31, 2022",
      sov: "15%",
      adPlays: 3600,
      weeklyRateCard: "4,200",
      monthlyRateCard: "14,000",
      discountedMonthlyRateCard: "11,200"
    },
    {
      id: 3,
      name: "Static Billboard Beta",
      dates: "Jul 25 - Jul 31, 2022",
      sov: "100%",
      adPlays: 1800,
      weeklyRateCard: "2,200",
      monthlyRateCard: "8,500",
      discountedMonthlyRateCard: "6,800"
    },
    {
      id: 4,
      name: "Digital Billboard Gamma",
      dates: "Aug 01 - Aug 31, 2022",
      sov: "20%",
      adPlays: 7200,
      weeklyRateCard: "5,400",
      monthlyRateCard: "18,000",
      discountedMonthlyRateCard: "14,400"
    }
  ];

  const handleSelectItem = (index: number) => {
    setSelectedItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedItems(inventoryData.map((_, index) => index));
    } else {
      setSelectedItems([]);
    }
  };

  const handleCurrentPriceChange = (index: number, value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    setCurrentPrices(prev => ({ ...prev, [index]: numericValue }));
    
    // Auto-calculate proposed price if discount is present
    const discount = discountValues[index];
    const discountType = discountTypes[index];
    if (discount) {
      calculateProposedPrice(index, numericValue, discount, discountType);
    }
  };

  const handleDiscountChange = (index: number, value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    setDiscountValues(prev => ({ ...prev, [index]: numericValue }));
    
    // Auto-calculate proposed price
    const currentPrice = currentPrices[index];
    const discountType = discountTypes[index];
    if (currentPrice) {
      calculateProposedPrice(index, currentPrice, numericValue, discountType);
    }
  };

  const handleDiscountTypeChange = (index: number, type: string) => {
    setDiscountTypes(prev => ({ ...prev, [index]: type }));
    
    // Recalculate proposed price with new discount type
    const currentPrice = currentPrices[index];
    const discount = discountValues[index];
    if (currentPrice && discount) {
      calculateProposedPrice(index, currentPrice, discount, type);
    }
  };

  const handleProposedPriceChange = (index: number, value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    setProposedPrices(prev => ({ ...prev, [index]: numericValue }));
  };

  const handleAdPlaysChange = (index: number, value: string) => {
    setAdPlaysValues(prev => ({ ...prev, [index]: value }));
  };

  const calculateProposedPrice = (index: number, currentPrice?: string, discount?: string, discountType?: string) => {
    const price = parseFloat(currentPrice || currentPrices[index] || "0");
    const discountVal = parseFloat(discount || discountValues[index] || "0");
    const type = discountType || discountTypes[index];
    
    let proposedPrice = price;
    
    if (type === "percent") {
      proposedPrice = price - (price * discountVal / 100);
    } else {
      proposedPrice = price - discountVal;
    }
    
    setProposedPrices(prev => ({ 
      ...prev, 
      [index]: Math.max(0, proposedPrice).toFixed(2) 
    }));
  };

  const calculateBulkProposedPrice = (currentPrice: string, discount: string, discountType: string) => {
    const price = parseFloat(currentPrice || "0");
    const discountVal = parseFloat(discount || "0");
    
    let proposedPrice = price;
    
    if (discountType === "percent") {
      proposedPrice = price - (price * discountVal / 100);
    } else {
      proposedPrice = price - discountVal;
    }
    
    return Math.max(0, proposedPrice).toFixed(2);
  };

  const applyBulkChanges = () => {
    selectedItems.forEach(index => {
      if (bulkCurrentPrice) {
        setCurrentPrices(prev => ({ ...prev, [index]: bulkCurrentPrice }));
      }
      if (bulkDiscountValue) {
        setDiscountValues(prev => ({ ...prev, [index]: bulkDiscountValue }));
        setDiscountTypes(prev => ({ ...prev, [index]: bulkDiscountType }));
      }
      if (bulkProposedPrice) {
        setProposedPrices(prev => ({ ...prev, [index]: bulkProposedPrice }));
      }
    });
    
    toast({
      title: "Success",
      description: `Bulk changes applied to ${selectedItems.length} items.`,
    });
    
    setShowBulkEdit(false);
    setBulkCurrentPrice("");
    setBulkDiscountValue("");
    setBulkProposedPrice("");
  };

  const applyCampaignDiscount = () => {
    const discount = parseFloat(campaignDiscount);
    
    // Apply discount to all items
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
    toast({
      title: "Success",
      description: "Custom fees have been saved successfully.",
    });
    setShowCustomFees(false);
  };

  const saveNegotiation = () => {
    toast({
      title: "Success",
      description: "Negotiation saved successfully.",
    });
    setShowSummary(false);
    setLocation("/campaigns/review/254");
  };

  const calculateTotals = () => {
    const subTotal = Object.values(proposedPrices).reduce((sum, price) => sum + parseFloat(price || "0"), 0);
    
    let netTotal = subTotal;
    customFees.filter(fee => fee.chargedOn === "Sub Total").forEach(fee => {
      netTotal += (subTotal * fee.percentage / 100);
    });
    
    let grandTotal = netTotal;
    customFees.filter(fee => fee.chargedOn === "Net Total").forEach(fee => {
      grandTotal += (netTotal * fee.percentage / 100);
    });
    
    return {
      subTotal: subTotal.toFixed(2),
      netTotal: netTotal.toFixed(2),
      grandTotal: grandTotal.toFixed(2)
    };
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/campaigns")}
              className="text-gray-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Campaigns
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Negotiation - Campaign_3924
              </h1>
              <p className="text-sm text-gray-500">Traditional | 4 Inventories Selected</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <ViewButton 
              inventories={inventoriesForView}
              className="text-sm px-3 py-2"
            />
            <Button
              onClick={() => setShowSummary(true)}
              className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2"
            >
              Summary
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Chat */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Negotiation Chat</h2>
            <p className="text-sm text-gray-500">Collaborate on pricing</p>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-blue-900">System</p>
                <p className="text-sm text-blue-800 mt-1">
                  Negotiation session started. Current discount level: {discountLevel}
                </p>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-gray-900">Agent</p>
                <p className="text-sm text-gray-700 mt-1">
                  I've applied a 20% discount across all inventories. Please review the proposed pricing.
                </p>
              </div>
            </div>
          </div>
          
          {/* Chat Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <Input
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1"
              />
              <Button size="sm" className="px-3">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Panel - Negotiation Table */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Controls */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Label className="text-sm font-medium">Rate Card:</Label>
                  <Select value={selectedRateCard} onValueChange={setSelectedRateCard}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Label className="text-sm font-medium">SOV:</Label>
                  <Select value={selectedSOV} onValueChange={setSelectedSOV}>
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5%</SelectItem>
                      <SelectItem value="10">10%</SelectItem>
                      <SelectItem value="15">15%</SelectItem>
                      <SelectItem value="20">20%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Label className="text-sm font-medium">Campaign Discount:</Label>
                  <Input
                    type="text"
                    value={campaignDiscount}
                    onChange={(e) => setCampaignDiscount(e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="20"
                    className="w-16 text-sm"
                  />
                  <span className="text-sm text-gray-500">%</span>
                  <Button 
                    size="sm" 
                    onClick={applyCampaignDiscount}
                    disabled={!campaignDiscount}
                    className="text-xs"
                  >
                    Apply
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {selectedItems.length > 0 && (
                  <Button
                    size="sm"
                    onClick={() => setShowBulkEdit(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Bulk Edit ({selectedItems.length})
                  </Button>
                )}
                
                <Dialog open={showCustomFees} onOpenChange={setShowCustomFees}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      Custom Fees
                    </Button>
                  </DialogTrigger>
                </Dialog>
                
                <Dialog open={showSettings} onOpenChange={setShowSettings}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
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
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inventory</th>
                    {visibleColumns.monthlyRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monthly Rate Card</th>}
                    {visibleColumns.discountedMonthlyRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discounted Monthly Rate Card</th>}
                    {visibleColumns.discount && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>}
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedules</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bonus</th>
                    {visibleColumns.sov && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SOV</th>}
                    {visibleColumns.adPlays && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Plays</th>}
                    {visibleColumns.scheduleRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule Rate Card</th>}
                    {visibleColumns.discountedScheduleRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discounted Schedule Rate Card</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventoryData.map((item, index) => {
                    const isSelected = selectedItems.includes(index);
                    
                    return (
                      <tr key={item.id} className={isSelected ? "bg-blue-50" : ""}>
                        {/* Checkbox - Per Row */}
                        <td className="px-4 py-4">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleSelectItem(index)}
                          />
                        </td>
                        {/* Inventory - Per Row */}
                        <td className="px-4 py-4">
                          <div className="text-sm font-medium text-gray-900">{item.name}</div>
                        </td>
                        {/* Monthly Rate Card - Per Row */}
                        {visibleColumns.monthlyRateCard && (
                          <td className="px-4 py-4 text-sm text-gray-900">
                            MYR {item.monthlyRateCard}
                          </td>
                        )}
                        {/* Discounted Monthly Rate Card - Per Row */}
                        {visibleColumns.discountedMonthlyRateCard && (
                          <td className="px-4 py-4 text-sm text-gray-900">
                            MYR {item.discountedMonthlyRateCard}
                          </td>
                        )}
                        {/* Discount - Per Row */}
                        {visibleColumns.discount && (
                          <td className="px-4 py-4">
                            <div className="flex items-center space-x-1">
                              <Input
                                type="text"
                                value={discountValues[index] || ""}
                                onChange={(e) => handleDiscountChange(index, e.target.value)}
                                className="w-16 text-sm"
                                placeholder="0"
                              />
                              <Select
                                value={discountTypes[index] || "percent"}
                                onValueChange={(value) => handleDiscountTypeChange(index, value)}
                              >
                                <SelectTrigger className="w-12 h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="percent">%</SelectItem>
                                  <SelectItem value="amount">$</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </td>
                        )}
                        {/* Schedules - Per Row */}
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {item.dates}
                        </td>
                        {/* Bonus - Per Row */}
                        <td className="px-4 py-4">
                          <Select
                            value={bonusTypes[index] || "None"}
                            onValueChange={(value) => handleBonusTypeChange(index, value)}
                          >
                            <SelectTrigger className="w-24 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="None">None</SelectItem>
                              <SelectItem value="SAB">SAB</SelectItem>
                              <SelectItem value="GB">GB</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        {/* SOV - Per Row */}
                        {visibleColumns.sov && (
                          <td className="px-4 py-4 text-sm text-gray-900">
                            {getSOVForBonus(bonusTypes[index] || "None", index)}
                          </td>
                        )}
                        {/* Ad Plays - Per Row */}
                        {visibleColumns.adPlays && (
                          <td className="px-4 py-4">
                            <Input
                              type="text"
                              value={adPlaysValues[index] || getAdPlaysForBonus(bonusTypes[index] || "None", index)}
                              onChange={(e) => handleAdPlaysChange(index, e.target.value)}
                              className="w-32 text-sm"
                              placeholder="e.g. 500 or 100-1000"
                              readOnly={bonusTypes[index] === "SAB"}
                            />
                          </td>
                        )}
                        {/* Schedule Rate Card - Per Row */}
                        {visibleColumns.scheduleRateCard && (
                          <td className="px-4 py-4">
                            <Input
                              type="text"
                              value={currentPrices[index] || "0.00"}
                              onChange={(e) => handleCurrentPriceChange(index, e.target.value)}
                              className="w-32 text-sm"
                              placeholder="Enter price"
                            />
                          </td>
                        )}
                        {/* Discounted Schedule Rate Card - Per Row */}
                        {visibleColumns.discountedScheduleRateCard && (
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
                    );
                  })}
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
                    {/* Price Header */}
                    <div className="flex justify-between items-center mb-4">
                      <div></div>
                      <h3 className="font-medium text-gray-700">Proposed Price</h3>
                    </div>

                    {/* Sub Total */}
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Sub Total</span>
                        <span className="font-medium">MYR {calculateTotals().subTotal}</span>
                      </div>
                      {customFees.filter(fee => fee.chargedOn === "Sub Total").map((fee, index) => {
                        const feeAmount = (parseFloat(calculateTotals().subTotal) * fee.percentage / 100).toFixed(2);
                        const sign = fee.percentage >= 0 ? "+" : "-";
                        return (
                          <div key={index} className="flex justify-between items-center mt-2 text-sm">
                            <span className="text-gray-600">{fee.name} ({fee.percentage}%)</span>
                            <span className="text-gray-600">{sign} MYR {Math.abs(parseFloat(feeAmount)).toFixed(2)}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Net Total */}
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Net Total</span>
                        <span className="font-medium">MYR {calculateTotals().netTotal}</span>
                      </div>
                      {customFees.filter(fee => fee.chargedOn === "Net Total").map((fee, index) => {
                        const feeAmount = (parseFloat(calculateTotals().netTotal) * fee.percentage / 100).toFixed(2);
                        const sign = fee.percentage >= 0 ? "+" : "-";
                        return (
                          <div key={index} className="flex justify-between items-center mt-2 text-sm">
                            <span className="text-gray-600">{fee.name} ({fee.percentage}%)</span>
                            <span className="text-gray-600">{sign} MYR {Math.abs(parseFloat(feeAmount)).toFixed(2)}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Payment Terms */}
                    {paymentTerms && (
                      <div className="bg-gray-50 p-3 rounded">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">Payment Terms</h3>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setIsEditingPaymentTerms(!isEditingPaymentTerms)}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              {isEditingPaymentTerms ? "Cancel" : "Edit"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setPaymentTerms("");
                                setIsEditingPaymentTerms(false);
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        {isEditingPaymentTerms ? (
                          <div className="space-y-2">
                            <textarea
                              value={paymentTerms}
                              onChange={(e) => setPaymentTerms(e.target.value)}
                              className="w-full p-2 text-sm border rounded resize-none"
                              rows={3}
                              placeholder="Enter payment terms..."
                            />
                            <div className="flex justify-end space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setIsEditingPaymentTerms(false)}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => setIsEditingPaymentTerms(false)}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                              >
                                Save
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600">
                            {paymentTerms}
                          </p>
                        )}
                      </div>
                    )}
                    
                    {!paymentTerms && (
                      <div className="bg-gray-50 p-3 rounded border-dashed border-2 border-gray-300">
                        <div className="text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPaymentTerms("Payment to be cleared within 45 days of the invoice prepared date");
                              setIsEditingPaymentTerms(true);
                            }}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Payment Terms
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Grand Total */}
                    <div className="bg-blue-100 p-3 rounded border border-blue-200">
                      <div className="flex justify-between items-center">
                        <span className="font-bold">Grand Total</span>
                        <span className="font-bold">MYR {calculateTotals().grandTotal}</span>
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
                <Label className="text-sm font-medium">Schedule Rate Card</Label>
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
                  placeholder="Enter new schedule rate card price"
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
                <Label className="text-sm font-medium">Discounted Schedule Rate Card (Auto-calculated)</Label>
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
                            <Select 
                              value={fee.chargedOn}
                              onValueChange={(value) => {
                                const updatedFees = [...customFees];
                                updatedFees[index].chargedOn = value;
                                setCustomFees(updatedFees);
                              }}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Sub Total">Sub Total</SelectItem>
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