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
    negotiationMonthlyRateCard: true,
    negotiationDiscountedMonthlyRateCard: true,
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

  // Schedule tags state
  const [scheduleTags, setScheduleTags] = useState<{ [key: number]: string[] }>({
    0: ["SAB"],
    1: ["GB"],
    2: [],
    3: ["SAB", "Premium"],
    4: ["GB"]
  });

  // Tag input states
  const [showTagDialog, setShowTagDialog] = useState<number | null>(null);
  const [newTag, setNewTag] = useState("");
  const [predefinedTags] = useState(["SAB", "GB", "Premium", "Standard", "Express", "Priority"]);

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



  // Calculate negotiation columns based on discount
  const calculateNegotiationMonthlyRateCard = (item: any, index: number) => {
    const discount = discountValues[index] || "20";
    const discountType = discountTypes[index] || "percent";
    const monthlyRateCard = parseFloat(item.monthlyRateCard.toString()) || 0;

    if (discountType === "percent") {
      return (monthlyRateCard * (1 - parseFloat(discount) / 100)).toFixed(2);
    } else {
      return Math.max(0, monthlyRateCard - parseFloat(discount)).toFixed(2);
    }
  };

  const calculateNegotiationDiscountedMonthlyRateCard = (item: any, index: number) => {
    const discount = discountValues[index] || "20";
    const discountType = discountTypes[index] || "percent";
    const discountedMonthlyRateCard = parseFloat(item.discountedMonthlyRateCard.toString()) || 0;

    if (discountType === "percent") {
      return (discountedMonthlyRateCard * (1 - parseFloat(discount) / 100)).toFixed(2);
    } else {
      return Math.max(0, discountedMonthlyRateCard - parseFloat(discount)).toFixed(2);
    }
  };

  // Calculate rate card values based on SOV percentage
  const calculateRateCardValues = (basePrice: number, sovPercent: number) => {
    const rateCardValue = basePrice * (sovPercent / 100);
    const discountValue = rateCardValue * 0.8; // 20% discount on rate card
    return {
      rateCard: rateCardValue.toFixed(2),
      discount: discountValue.toFixed(2)
    };
  };

  // Restructured inventory data with schedule-based rows
  const inventoryData = [
    {
      inventoryId: "BB001",
      inventoryName: "Digital Billboard Alpha",
      location: "Downtown Plaza",
      tag: "Digital",
      monthlyRateCard: 1100,
      discountedMonthlyRateCard: 1000,
      scheduleId: 1,
      sov: "10%",
      adPlays: 2400,
      dates: "Jul 25, 2022 - Jul 31, 2022",
      isFirstSchedule: true
    },
    {
      inventoryId: "BB001",
      inventoryName: "Digital Billboard Alpha", 
      location: "Downtown Plaza",
      tag: "Digital",
      monthlyRateCard: 1100,
      discountedMonthlyRateCard: 1000,
      scheduleId: 2,
      sov: "15%",
      adPlays: 3600,
      dates: "Aug 01, 2022 - Aug 31, 2022",
      isFirstSchedule: false
    },
    {
      inventoryId: "BB002",
      inventoryName: "Static Billboard Beta",
      location: "Shopping Center",
      tag: "Static",
      monthlyRateCard: 800,
      discountedMonthlyRateCard: 720,
      scheduleId: 3,
      sov: "100%",
      adPlays: 0,
      dates: "Jul 25, 2022 - Jul 31, 2022",
      isFirstSchedule: true
    },
    {
      inventoryId: "BB003",
      inventoryName: "Digital Billboard Gamma",
      location: "Business District",
      tag: "Digital",
      monthlyRateCard: 1200,
      discountedMonthlyRateCard: 1080,
      scheduleId: 4,
      sov: "5%",
      adPlays: 1800,
      dates: "Jul 25, 2022 - Jul 31, 2022",
      isFirstSchedule: true
    },
    {
      inventoryId: "BB003",
      inventoryName: "Digital Billboard Gamma",
      location: "Business District",
      tag: "Digital",
      monthlyRateCard: 1200,
      discountedMonthlyRateCard: 1080,
      scheduleId: 5,
      sov: "20%",
      adPlays: 7200,
      dates: "Aug 01, 2022 - Aug 31, 2022",
      isFirstSchedule: false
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

  // Tag management functions
  const addTagToSchedule = (scheduleIndex: number, tag: string) => {
    if (!tag.trim()) return;
    
    setScheduleTags(prev => ({
      ...prev,
      [scheduleIndex]: [...(prev[scheduleIndex] || []), tag.trim()]
    }));
    setNewTag("");
  };

  const removeTagFromSchedule = (scheduleIndex: number, tagIndex: number) => {
    setScheduleTags(prev => ({
      ...prev,
      [scheduleIndex]: prev[scheduleIndex].filter((_, index) => index !== tagIndex)
    }));
  };

  const handleTagDialogClose = () => {
    setShowTagDialog(null);
    setNewTag("");
  };

  const calculateTotals = () => {
    // Calculate summary totals based on proposed prices
    const subTotal = Object.values(proposedPrices).reduce((sum, price) => sum + parseFloat(price || "0"), 0);
    
    // Calculate custom fees for Sub Total
    const subTotalFees = customFees
      .filter(fee => fee.chargedOn === "Sub Total")
      .reduce((sum, fee) => sum + (subTotal * fee.percentage / 100), 0);
    
    const netTotal = subTotal + subTotalFees;
    
    // Calculate custom fees for Net Total
    const netTotalFees = customFees
      .filter(fee => fee.chargedOn === "Net Total")
      .reduce((sum, fee) => sum + (netTotal * fee.percentage / 100), 0);
    
    const grandTotal = netTotal + netTotalFees;
    
    return {
      subTotal: subTotal.toFixed(2),
      subTotalFees: subTotalFees.toFixed(2),
      netTotal: netTotal.toFixed(2),
      netTotalFees: netTotalFees.toFixed(2),
      grandTotal: grandTotal.toFixed(2)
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

  const handleAdPlaysChange = (index: number, value: string) => {
    // Allow numbers, hyphens for ranges, and spaces
    const formattedValue = value.replace(/[^0-9\-\s]/g, '');
    
    setAdPlaysValues(prev => ({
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
                  <Select value="monthly" onValueChange={setSelectedRateCard}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly Rate Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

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

          {/* Search Bar and Action Buttons */}
          <div className="mb-4 flex items-center gap-4">
            <div className="relative flex-1">
              <Input
                placeholder="Search Inventories"
                className="pr-10"
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <Button size="sm" variant="ghost">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <ViewButton 
                inventories={inventoriesForView}
                variant="outline"
                size="sm"
              />
              <Dialog open={showSettings} onOpenChange={setShowSettings}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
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
                    {visibleColumns.negotiationMonthlyRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Negotiation Monthly Rate Card</th>}
                    {visibleColumns.negotiationDiscountedMonthlyRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Negotiation Discounted Monthly Rate Card</th>}
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedules</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tags</th>
                    {visibleColumns.sov && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SOV</th>}
                    {visibleColumns.adPlays && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Plays</th>}
                    {visibleColumns.scheduleRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule Rate Card</th>}
                    {visibleColumns.discountedScheduleRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discounted Schedule Rate Card</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventoryData.map((item, index) => {
                    const scheduleCount = inventoryData.filter(inv => inv.inventoryId === item.inventoryId).length;
                    return (
                      <tr key={`${item.inventoryId}-${item.scheduleId}`}>
                        <td className="px-4 py-4">
                          <Checkbox
                            checked={selectedItems.includes(index)}
                            onCheckedChange={(checked) => handleSelectItem(index, !!checked)}
                          />
                        </td>
                        {/* Combined Inventory Column - No Thumbnail */}
                        {item.isFirstSchedule && (
                          <td className="px-4 py-4 border-r" rowSpan={scheduleCount}>
                            <div className="space-y-1">
                              <div className="font-medium text-sm">{item.inventoryName}</div>
                              <div className="text-xs text-gray-500">{item.location}</div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-600 font-bold">{item.inventoryId}</span>
                                <Badge 
                                  className={`text-xs ${item.tag === "Digital" ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800"}`}
                                >
                                  {item.tag}
                                </Badge>
                              </div>
                            </div>
                          </td>
                        )}
                        {/* Monthly Rate Card - Merged */}
                        {visibleColumns.monthlyRateCard && item.isFirstSchedule && (
                          <td className="px-4 py-4 text-sm text-gray-900 border-r" rowSpan={scheduleCount}>
                            USD {item.monthlyRateCard}
                          </td>
                        )}
                        {/* Discounted Monthly Rate Card - Merged */}
                        {visibleColumns.discountedMonthlyRateCard && item.isFirstSchedule && (
                          <td className="px-4 py-4 text-sm text-gray-900 border-r" rowSpan={scheduleCount}>
                            USD {item.discountedMonthlyRateCard}
                          </td>
                        )}
                        {/* Discount - Inventory level */}
                        {visibleColumns.discount && item.isFirstSchedule && (
                          <td className="px-4 py-4 border-r" rowSpan={scheduleCount}>
                            <div className="flex items-center space-x-2">
                              <Input
                                type="text"
                                placeholder="20"
                                value={discountValues[index] || "20"}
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
                        {/* Negotiation Monthly Rate Card - Inventory level */}
                        {visibleColumns.negotiationMonthlyRateCard && item.isFirstSchedule && (
                          <td className="px-4 py-4 text-sm text-gray-900 border-r" rowSpan={scheduleCount}>
                            USD {calculateNegotiationMonthlyRateCard(item, index)}
                          </td>
                        )}
                        {/* Negotiation Discounted Monthly Rate Card - Inventory level */}
                        {visibleColumns.negotiationDiscountedMonthlyRateCard && item.isFirstSchedule && (
                          <td className="px-4 py-4 text-sm text-gray-900 border-r" rowSpan={scheduleCount}>
                            USD {calculateNegotiationDiscountedMonthlyRateCard(item, index)}
                          </td>
                        )}
                        {/* Schedules - Per Row */}
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {item.dates}
                        </td>
                        {/* Tags - Per Row */}
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1 items-center">
                            {(scheduleTags[index] || []).map((tag, tagIndex) => (
                              <Badge 
                                key={tagIndex} 
                                variant="secondary" 
                                className="text-xs px-2 py-1 bg-blue-100 text-blue-700 hover:bg-blue-200"
                              >
                                {tag}
                                <button
                                  onClick={() => removeTagFromSchedule(index, tagIndex)}
                                  className="ml-1 text-blue-600 hover:text-blue-800"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setShowTagDialog(index)}
                              className="text-xs p-1 h-6 w-6 text-gray-400 hover:text-gray-600"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </td>
                        {/* SOV - Per Row */}
                        {visibleColumns.sov && (
                          <td className="px-4 py-4 text-sm text-gray-900">
                            {item.sov}
                          </td>
                        )}
                        {/* Ad Plays - Per Row */}
                        {visibleColumns.adPlays && (
                          <td className="px-4 py-4">
                            <Input
                              type="text"
                              value={adPlaysValues[index] || (item.adPlays > 0 ? item.adPlays.toString() : '')}
                              onChange={(e) => handleAdPlaysChange(index, e.target.value)}
                              className="w-32 text-sm"
                              placeholder="e.g. 500 or 100-1000"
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

        {/* Schedule Tags Dialog */}
        <Dialog open={showTagDialog !== null} onOpenChange={(open) => !open && handleTagDialogClose()}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Manage Schedule Tags</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Current Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {showTagDialog !== null && (scheduleTags[showTagDialog] || []).map((tag, tagIndex) => (
                    <Badge 
                      key={tagIndex} 
                      variant="secondary" 
                      className="bg-blue-100 text-blue-700"
                    >
                      {tag}
                      <button
                        onClick={() => removeTagFromSchedule(showTagDialog!, tagIndex)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                  {showTagDialog !== null && (scheduleTags[showTagDialog] || []).length === 0 && (
                    <span className="text-sm text-gray-500">No tags assigned</span>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Quick Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {predefinedTags.map((tag) => (
                    <Button
                      key={tag}
                      size="sm"
                      variant="outline"
                      onClick={() => showTagDialog !== null && addTagToSchedule(showTagDialog, tag)}
                      className="text-xs h-7"
                      disabled={showTagDialog !== null && (scheduleTags[showTagDialog] || []).includes(tag)}
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Add Custom Tag</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Enter custom tag"
                    className="flex-1"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && showTagDialog !== null) {
                        addTagToSchedule(showTagDialog, newTag);
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    onClick={() => showTagDialog !== null && addTagToSchedule(showTagDialog, newTag)}
                    disabled={!newTag.trim() || (showTagDialog !== null && (scheduleTags[showTagDialog] || []).includes(newTag.trim()))}
                  >
                    Add
                  </Button>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={handleTagDialogClose}>
                  Done
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}