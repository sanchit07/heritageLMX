import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Settings, Plus, X, Trash2, Copy, Info, AlertTriangle, Calendar, Eye } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { ViewButton } from "@/components/view-button";

interface Schedule {
  id: string;
  dates: string;
  timeSlots?: string[]; // Array of time slots like ["10 AM - 2 PM", "4 PM - 6 PM", "8 PM - 10 PM"]
  bonusType: string;
  sov: string;
  adPlays: string; // This will be calculated based on SOV
  scheduleRateCard: string;
  discountedScheduleRateCard: string;
  isRoadblock?: boolean; // New field for Roadblock functionality
}

interface InventoryItem {
  id: number;
  name: string;
  type: string;
  schedules: Schedule[];
  monthlyRateCard: string;
  discountedMonthlyRateCard: string;
}

export default function OptimisePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedRateCard, setSelectedRateCard] = useState("monthly");
  const [selectedSOV, setSelectedSOV] = useState("10");
  const [showCustomFees, setShowCustomFees] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedSchedules, setSelectedSchedules] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [bulkCurrentPrice, setBulkCurrentPrice] = useState("");
  const [bulkDiscountValue, setBulkDiscountValue] = useState("");
  const [bulkDiscountType, setBulkDiscountType] = useState("percent");
  const [bulkProposedPrice, setBulkProposedPrice] = useState("");
  const [campaignDiscount, setCampaignDiscount] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("Payment to be cleared within 45 days of the invoice prepared date");
  const [isEditingPaymentTerms, setIsEditingPaymentTerms] = useState(false);
  
  // Column visibility settings
  const [visibleColumns, setVisibleColumns] = useState({
    monthlyRateCard: true,
    discountedMonthlyRateCard: false,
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

  // Discount values state - inventory level (not schedule level)
  const [discountValues, setDiscountValues] = useState<{ [key: number]: string }>({
    0: "20", // Digital Billboard Alpha
    1: "20", // Digital Billboard Gamma
    2: "20", // Static Billboard Beta
    3: "20"  // Digital Billboard Delta
  });

  // SOV availability checking state
  const [sovConflicts, setSovConflicts] = useState<Record<string, any>>({});
  const [showAvailabilityAlert, setShowAvailabilityAlert] = useState(false);

  // Mock existing bookings for availability checking
  const existingBookings: Record<number, Array<{
    id: string;
    campaignName: string;
    startDate: string;
    endDate: string;
    timeSlots: string[];
    sovPercentage: number;
  }>> = {
    0: [ // Digital Billboard Alpha
      {
        id: 'existing-1',
        campaignName: 'Summer Sale Campaign',
        startDate: '2025-06-20',
        endDate: '2025-07-10',
        timeSlots: ['08:00', '09:00', '10:00', '18:00', '19:00', '20:00'],
        sovPercentage: 75
      }
    ],
    1: [ // Digital Billboard Gamma  
      {
        id: 'existing-2',
        campaignName: 'Brand Awareness Drive',
        startDate: '2025-06-15',
        endDate: '2025-07-15',
        timeSlots: ['12:00', '13:00', '14:00', '15:00', '16:00'],
        sovPercentage: 85
      }
    ]
  };

  // SOV availability checking function
  const checkSOVAvailability = (inventoryIndex: number, scheduleIndex: number, requestedSOV: number) => {
    const inventory = inventoryData[inventoryIndex];
    if (!inventory) return;

    const bookings = existingBookings[inventoryIndex] || [];
    const totalExistingSOV = bookings.reduce((acc, booking) => acc + booking.sovPercentage, 0);
    const availableSOV = 100 - totalExistingSOV;
    
    if (requestedSOV > availableSOV) {
      const conflictData = {
        inventoryName: inventory.name,
        inventoryIndex,
        scheduleIndex,
        requestedSOV,
        availableSOV,
        totalExistingSOV,
        conflictingCampaigns: bookings,
        overBookingAmount: requestedSOV - availableSOV
      };

      setSovConflicts(prev => ({
        ...prev,
        [`${inventoryIndex}-${scheduleIndex}`]: conflictData
      }));
      setShowAvailabilityAlert(true);

      toast({
        title: "SOV Availability Conflict",
        description: `Only ${availableSOV}% SOV available. You requested ${requestedSOV}%.`,
        variant: "destructive"
      });
    } else {
      // Remove conflict if it exists
      setSovConflicts(prev => {
        const newConflicts = { ...prev };
        delete newConflicts[`${inventoryIndex}-${scheduleIndex}`];
        return newConflicts;
      });
      
      // Hide alert if no conflicts remain
      if (Object.keys(sovConflicts).length <= 1) {
        setShowAvailabilityAlert(false);
      }
    }
  };

  // Discount types state - inventory level (not schedule level)
  const [discountTypes, setDiscountTypes] = useState<{ [key: number]: string }>({
    0: "percent",
    1: "percent",
    2: "percent",
    3: "percent"
  });

  // Inventory data with multiple schedules
  const [inventoryData, setInventoryData] = useState<InventoryItem[]>([
    {
      id: 1,
      name: "Digital Billboard Alpha",
      type: "digital",
      monthlyRateCard: "12,000",
      discountedMonthlyRateCard: "9,600",
      schedules: [
        {
          id: "1_1",
          dates: "Jul 25 - Jul 31, 2022",
          timeSlots: ["10 AM - 2 PM", "4 PM - 6 PM", "8 PM - 10 PM"],
          bonusType: "SAB",
          sov: "15",
          adPlays: "3780",
          scheduleRateCard: "850.00",
          discountedScheduleRateCard: "500.00"
        },
        {
          id: "1_2",
          dates: "Aug 01 - Aug 07, 2022",
          timeSlots: ["9 AM - 5 PM"],
          bonusType: "GB",
          sov: "15",
          adPlays: "3600",
          scheduleRateCard: "950.00",
          discountedScheduleRateCard: "760.00"
        }
      ]
    },
    {
      id: 2,
      name: "Digital Billboard Gamma",
      type: "digital",
      monthlyRateCard: "14,000",
      discountedMonthlyRateCard: "11,200",
      schedules: [
        {
          id: "2_1",
          dates: "Aug 01 - Aug 31, 2022",
          timeSlots: ["6 AM - 10 AM", "6 PM - 10 PM"],
          bonusType: "GB",
          sov: "15",
          adPlays: "3600",
          scheduleRateCard: "920.00",
          discountedScheduleRateCard: "500.00"
        }
      ]
    },
    {
      id: 3,
      name: "Static Billboard Beta",
      type: "classic",
      monthlyRateCard: "8,500",
      discountedMonthlyRateCard: "6,800",
      schedules: [
        {
          id: "3_1",
          dates: "Jul 25 - Jul 31, 2022",
          bonusType: "None",
          sov: "20%",
          adPlays: "1800",
          scheduleRateCard: "780.00",
          discountedScheduleRateCard: "500.00"
        },
        {
          id: "3_2",
          dates: "Aug 15 - Aug 21, 2022",
          bonusType: "SAB",
          sov: "10",
          adPlays: "2520",
          scheduleRateCard: "720.00",
          discountedScheduleRateCard: "600.00"
        },
        {
          id: "3_3",
          dates: "Sep 01 - Sep 07, 2022",
          bonusType: "GB",
          sov: "10%",
          adPlays: "2400",
          scheduleRateCard: "800.00",
          discountedScheduleRateCard: "640.00"
        }
      ]
    },
    {
      id: 4,
      name: "Digital Billboard Delta",
      type: "digital",
      monthlyRateCard: "18,000",
      discountedMonthlyRateCard: "14,400",
      schedules: [
        {
          id: "4_1",
          dates: "Aug 01 - Aug 31, 2022",
          bonusType: "SAB",
          sov: "20",
          adPlays: "5040",
          scheduleRateCard: "890.00",
          discountedScheduleRateCard: "500.00"
        }
      ]
    }
  ]);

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

  // Available SOV percentages for dropdown
  const sovOptions = [
    { value: "5", label: "5%" },
    { value: "10", label: "10%" },
    { value: "15", label: "15%" },
    { value: "20", label: "20%" },
    { value: "25", label: "25%" },
    { value: "30", label: "30%" },
    { value: "35", label: "35%" },
    { value: "40", label: "40%" },
    { value: "45", label: "45%" },
    { value: "50", label: "50%" }
  ];

  // Helper function to get inventory type tag styling
  const getInventoryTypeStyle = (type: string) => {
    switch (type) {
      case 'digital':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'classic':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Calculate Ad Plays based on SOV percentage
  const calculateAdPlaysFromSOV = (sovPercentage: string, bonusType: string) => {
    const sov = parseInt(sovPercentage);
    // Base calculation: assume 24 hours = 100% SOV, each hour = ~150 ad plays
    const hoursPerDay = (sov / 100) * 24;
    const adPlaysPerHour = 150;
    const totalAdPlays = Math.round(hoursPerDay * adPlaysPerHour * 7); // Weekly calculation
    
    return totalAdPlays.toString();
  };

  // Update schedule rate card based on SOV changes
  const updateRateCardForSOV = (sovPercentage: string, baseRate: string) => {
    const sov = parseInt(sovPercentage);
    const base = parseFloat(baseRate.replace(/,/g, ''));
    
    // Rate adjustment factor based on SOV (higher SOV = higher rate)
    const adjustmentFactor = 1 + (sov - 10) * 0.02; // 2% increase per percentage point above 10%
    const newRate = Math.round(base * adjustmentFactor);
    
    return newRate.toFixed(2);
  };

  // Helper function to calculate discounted price
  const calculateDiscountedPrice = (basePrice: string, discount: string, discountType: string) => {
    const base = parseFloat(basePrice.replace(/,/g, ''));
    const discountValue = parseFloat(discount);
    
    if (discountType === "percent") {
      return (base * (1 - discountValue / 100)).toFixed(2);
    } else {
      return (base - discountValue).toFixed(2);
    }
  };

  // Handle SOV change for a specific schedule
  const handleSOVChange = (inventoryIndex: number, scheduleIndex: number, sovValue: string) => {
    const requestedSOV = parseInt(sovValue);
    
    // Check SOV availability before making changes
    if (requestedSOV > 0) {
      checkSOVAvailability(inventoryIndex, scheduleIndex, requestedSOV);
    }
    
    setInventoryData(prev => {
      const newData = [...prev];
      const schedule = newData[inventoryIndex].schedules[scheduleIndex];
      
      if (schedule.bonusType !== "SAB") {
        schedule.sov = sovValue;
        // Recalculate Ad Plays based on new SOV
        schedule.adPlays = calculateAdPlaysFromSOV(sovValue, schedule.bonusType);
        // Update rate cards based on SOV
        schedule.scheduleRateCard = updateRateCardForSOV(sovValue, schedule.scheduleRateCard);
        const discount = discountValues[inventoryIndex];
        const discountType = discountTypes[inventoryIndex];
        if (discount) {
          const discountedPrice = calculateDiscountedPrice(schedule.scheduleRateCard, discount, discountType);
          schedule.discountedScheduleRateCard = discountedPrice;
        }
      }
      return newData;
    });
  };

  // Handle bonus type change for a specific schedule
  const handleBonusTypeChange = (inventoryIndex: number, scheduleIndex: number, bonusType: string) => {
    setInventoryData(prev => {
      const newData = [...prev];
      const schedule = newData[inventoryIndex].schedules[scheduleIndex];
      schedule.bonusType = bonusType;
      
      // Set default SOV and calculate Ad Plays for all bonus types
      schedule.sov = "15"; // Default to 15%
      schedule.adPlays = calculateAdPlaysFromSOV("15", bonusType);
      
      return newData;
    });
  };

  // Handle schedule field updates
  const handleScheduleFieldUpdate = (inventoryIndex: number, scheduleIndex: number, field: string, value: string) => {
    setInventoryData(prev => {
      const newData = [...prev];
      const schedule = newData[inventoryIndex].schedules[scheduleIndex];
      (schedule as any)[field] = value;
      return newData;
    });
  };

  // Check if date ranges overlap
  const checkDateRangeOverlap = (dates1: string, dates2: string): boolean => {
    // Parse date strings like "Jul 25 - Jul 31, 2022"
    const parseDate = (dateStr: string) => {
      const parts = dateStr.split(' - ');
      if (parts.length !== 2) return null;
      
      const startPart = parts[0].trim();
      const endPart = parts[1].trim();
      
      // Extract year from end part
      const yearMatch = endPart.match(/\d{4}/);
      const year = yearMatch ? yearMatch[0] : new Date().getFullYear().toString();
      
      // Parse start and end dates
      const startDate = new Date(`${startPart}, ${year}`);
      const endDate = new Date(`${endPart}`);
      
      return { start: startDate, end: endDate };
    };

    const range1 = parseDate(dates1);
    const range2 = parseDate(dates2);
    
    if (!range1 || !range2) return false;
    
    return range1.start <= range2.end && range2.start <= range1.end;
  };

  // Check if a roadblock schedule overlaps with other schedules
  const hasRoadblockOverlap = (currentInventoryIndex: number, currentScheduleIndex: number): boolean => {
    const currentSchedule = inventoryData[currentInventoryIndex].schedules[currentScheduleIndex];
    if (!currentSchedule.isRoadblock) return false;

    for (let invIdx = 0; invIdx < inventoryData.length; invIdx++) {
      for (let schedIdx = 0; schedIdx < inventoryData[invIdx].schedules.length; schedIdx++) {
        // Skip the current schedule
        if (invIdx === currentInventoryIndex && schedIdx === currentScheduleIndex) continue;
        
        const otherSchedule = inventoryData[invIdx].schedules[schedIdx];
        if (checkDateRangeOverlap(currentSchedule.dates, otherSchedule.dates)) {
          return true;
        }
      }
    }
    return false;
  };

  // Handle roadblock checkbox change
  const handleRoadblockChange = (inventoryIndex: number, scheduleIndex: number, checked: boolean) => {
    setInventoryData(prev => {
      const newData = [...prev];
      newData[inventoryIndex].schedules[scheduleIndex].isRoadblock = checked;
      return newData;
    });
  };

  // Add new schedule to inventory
  const addScheduleToInventory = (inventoryIndex: number) => {
    setInventoryData(prev => {
      const newData = [...prev];
      const inventory = newData[inventoryIndex];
      const newScheduleIndex = inventory.schedules.length;
      
      const newSchedule: Schedule = {
        id: `${inventory.id}_${newScheduleIndex + 1}`,
        dates: "Select dates",
        bonusType: "None",
        sov: "10%",
        adPlays: "2400",
        scheduleRateCard: "0.00",
        discountedScheduleRateCard: "0.00"
      };
      
      inventory.schedules.push(newSchedule);
      return newData;
    });
    
    toast({
      title: "Success",
      description: "New schedule added successfully.",
    });
  };

  // Remove schedule from inventory
  const removeScheduleFromInventory = (inventoryIndex: number, scheduleIndex: number) => {
    setInventoryData(prev => {
      const newData = [...prev];
      const inventory = newData[inventoryIndex];
      
      // Don't allow removing the last schedule
      if (inventory.schedules.length <= 1) {
        toast({
          title: "Warning",
          description: "Cannot remove the last schedule from an inventory.",
          variant: "destructive"
        });
        return prev;
      }
      
      inventory.schedules.splice(scheduleIndex, 1);
      return newData;
    });
    
    toast({
      title: "Success",
      description: "Schedule removed successfully.",
    });
  };

  // Duplicate schedule
  const duplicateSchedule = (inventoryIndex: number, scheduleIndex: number) => {
    setInventoryData(prev => {
      const newData = [...prev];
      const inventory = newData[inventoryIndex];
      const originalSchedule = inventory.schedules[scheduleIndex];
      const newScheduleIndex = inventory.schedules.length;
      
      const duplicatedSchedule: Schedule = {
        ...originalSchedule,
        id: `${inventory.id}_${newScheduleIndex + 1}`,
        dates: `${originalSchedule.dates} (Copy)`
      };
      
      inventory.schedules.push(duplicatedSchedule);
      return newData;
    });
    
    toast({
      title: "Success",
      description: "Schedule duplicated successfully.",
    });
  };

  const handleSelectItem = (inventoryIndex: number, scheduleIndex: number) => {
    const scheduleKey = `${inventoryIndex}_${scheduleIndex}`;
    setSelectedSchedules(prev => 
      prev.includes(scheduleKey) 
        ? prev.filter(key => key !== scheduleKey)
        : [...prev, scheduleKey]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      const allSchedules: string[] = [];
      inventoryData.forEach((item, invIndex) => {
        item.schedules.forEach((_, schedIndex) => {
          allSchedules.push(`${invIndex}_${schedIndex}`);
        });
      });
      setSelectedSchedules(allSchedules);
    } else {
      setSelectedSchedules([]);
    }
  };

  // Handle inventory-level discount changes
  const handleInventoryDiscountChange = (inventoryIndex: number, value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    setDiscountValues(prev => ({ ...prev, [inventoryIndex]: numericValue }));
    
    // Auto-calculate proposed price for all schedules in this inventory
    const inventory = inventoryData[inventoryIndex];
    const discountType = discountTypes[inventoryIndex];
    inventory.schedules.forEach((_, scheduleIndex) => {
      const currentPrice = inventory.schedules[scheduleIndex].scheduleRateCard;
      if (currentPrice) {
        calculateProposedPrice(inventoryIndex, scheduleIndex, currentPrice, numericValue, discountType);
      }
    });
  };

  const handleInventoryDiscountTypeChange = (inventoryIndex: number, type: string) => {
    setDiscountTypes(prev => ({ ...prev, [inventoryIndex]: type }));
    
    // Recalculate proposed price for all schedules with new discount type
    const inventory = inventoryData[inventoryIndex];
    const discount = discountValues[inventoryIndex];
    if (discount) {
      inventory.schedules.forEach((_, scheduleIndex) => {
        const currentPrice = inventory.schedules[scheduleIndex].scheduleRateCard;
        if (currentPrice) {
          calculateProposedPrice(inventoryIndex, scheduleIndex, currentPrice, discount, type);
        }
      });
    }
  };

  const calculateProposedPrice = (inventoryIndex: number, scheduleIndex: number, currentPrice?: string, discount?: string, discountType?: string) => {
    const price = parseFloat(currentPrice || inventoryData[inventoryIndex].schedules[scheduleIndex].scheduleRateCard || "0");
    const discountVal = parseFloat(discount || discountValues[inventoryIndex as keyof typeof discountValues] || "0");
    const type = discountType || discountTypes[inventoryIndex as keyof typeof discountTypes] || "percent";
    
    let proposedPrice = price;
    
    if (type === "percent") {
      proposedPrice = price - (price * discountVal / 100);
    } else {
      proposedPrice = price - discountVal;
    }
    
    handleScheduleFieldUpdate(inventoryIndex, scheduleIndex, 'discountedScheduleRateCard', Math.max(0, proposedPrice).toFixed(2));
  };

  const applyCampaignDiscount = () => {
    const discount = parseFloat(campaignDiscount);
    
    // Apply discount to all inventories (not individual schedules)
    const newDiscountValues: { [key: number]: string } = {};
    const newDiscountTypes: { [key: number]: string } = {};
    
    inventoryData.forEach((_, invIndex) => {
      newDiscountValues[invIndex] = discount.toString();
      newDiscountTypes[invIndex] = "percent";
    });
    
    setDiscountValues(newDiscountValues);
    setDiscountTypes(newDiscountTypes);
    
    // Trigger calculation for all schedules across all inventories
    setTimeout(() => {
      inventoryData.forEach((item, invIndex) => {
        item.schedules.forEach((_, schedIndex) => {
          calculateProposedPrice(invIndex, schedIndex, undefined, discount.toString(), "percent");
        });
      });
    }, 0);
  };

  const applyBulkEdit = () => {
    if (selectedSchedules.length === 0) return;
    
    const currentPrice = parseFloat(bulkCurrentPrice);
    const discountValue = parseFloat(bulkDiscountValue);
    let proposedPrice = parseFloat(bulkProposedPrice);
    
    // Calculate proposed price if not manually set
    if (bulkCurrentPrice && bulkDiscountValue && !bulkProposedPrice) {
      if (bulkDiscountType === "percent") {
        proposedPrice = currentPrice - (currentPrice * discountValue / 100);
      } else {
        proposedPrice = currentPrice - discountValue;
      }
    }
    
    // Apply changes to selected schedules
    selectedSchedules.forEach(scheduleKey => {
      const [invIndex, schedIndex] = scheduleKey.split('_').map(Number);
      
      if (bulkCurrentPrice) {
        handleScheduleFieldUpdate(invIndex, schedIndex, 'scheduleRateCard', bulkCurrentPrice);
      }
      if (proposedPrice) {
        handleScheduleFieldUpdate(invIndex, schedIndex, 'discountedScheduleRateCard', proposedPrice.toFixed(2));
      }
    });
    
    // Clear bulk edit form
    setBulkCurrentPrice("");
    setBulkDiscountValue("");
    setBulkProposedPrice("");
    setShowBulkEdit(false);
    
    toast({
      title: "Success",
      description: `Bulk edit applied to ${selectedSchedules.length} schedules.`,
    });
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

  const saveOptimisation = () => {
    // Check if any schedule has Roadblock enabled
    const hasRoadblockModifications = inventoryData.some(inventory =>
      inventory.schedules.some(schedule => schedule.isRoadblock)
    );

    if (hasRoadblockModifications) {
      toast({
        title: "Roadblock Alert",
        description: "You have modified a Roadblock. Affected campaigns will be alerted.",
      });
    } else {
      toast({
        title: "Success",
        description: "Optimisation saved successfully.",
      });
    }
    setShowSummary(false);
    setLocation("/campaigns/review/254");
  };

  const calculateTotals = () => {
    let subTotal = 0;
    inventoryData.forEach(item => {
      item.schedules.forEach(schedule => {
        subTotal += parseFloat(schedule.discountedScheduleRateCard || "0");
      });
    });
    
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

  // Calculate total number of schedules for display
  const totalSchedules = inventoryData.reduce((sum, item) => sum + item.schedules.length, 0);

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Optimise - Campaign_3924
            </h1>
            <p className="text-sm text-gray-500">Traditional | {inventoryData.length} Inventories | {totalSchedules} Schedules</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/campaigns")}
              className="text-gray-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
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

      {/* SOV Availability Alerts */}
      {Object.keys(sovConflicts).length > 0 && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-4">
          <div className="space-y-4">
            {Object.values(sovConflicts).map((conflict: any, index) => (
              <Alert key={index} variant="destructive" className="bg-white border-red-300">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-3">
                    <div>
                      <strong className="text-red-800">SOV Availability Conflict - {conflict.inventoryName}</strong>
                      <p className="text-sm text-red-700 mt-1">
                        You requested {conflict.requestedSOV}% SOV, but only {conflict.availableSOV}% is available. 
                        Current inventory is {conflict.totalExistingSOV}% booked.
                      </p>
                    </div>
                    
                    {conflict.conflictingCampaigns.length > 0 && (
                      <div className="bg-red-100 p-3 rounded">
                        <h4 className="font-medium text-red-800 mb-2">Affected Campaigns:</h4>
                        {conflict.conflictingCampaigns.map((campaign: any, idx: number) => (
                          <div key={idx} className="text-sm text-red-700">
                            • {campaign.campaignName} ({campaign.sovPercentage}% SOV) - {campaign.startDate} to {campaign.endDate}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-700 border-red-300 hover:bg-red-100"
                        onClick={() => {
                          // Suggest reducing SOV to available amount
                          handleSOVChange(conflict.inventoryIndex, conflict.scheduleIndex, conflict.availableSOV.toString());
                        }}
                      >
                        Adjust SOV to {conflict.availableSOV}%
                      </Button>
                      
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-blue-700 border-blue-300 hover:bg-blue-100"
                        onClick={() => setLocation("/availability-view")}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Availability Details
                      </Button>
                      
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-orange-700 border-orange-300 hover:bg-orange-100"
                        onClick={() => {
                          // Enable roadblock for this schedule
                          setInventoryData(prev => {
                            const newData = [...prev];
                            newData[conflict.inventoryIndex].schedules[conflict.scheduleIndex].isRoadblock = true;
                            return newData;
                          });
                          // Clear the conflict since roadblock overrides availability
                          setSovConflicts(prev => {
                            const newConflicts = { ...prev };
                            delete newConflicts[`${conflict.inventoryIndex}-${conflict.scheduleIndex}`];
                            return newConflicts;
                          });
                          toast({
                            title: "Roadblock Enabled",
                            description: "This schedule will override existing bookings. Affected campaigns will be notified.",
                          });
                        }}
                      >
                        Enable Roadblock Override
                      </Button>
                    </div>
                    
                    <div className="text-xs text-red-600 mt-2">
                      <Info className="w-3 h-3 inline mr-1" />
                      You can click on <strong>View → Availability</strong> to see detailed slot availability and make informed scheduling decisions.
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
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
              {selectedSchedules.length > 0 && (
                <Button
                  size="sm"
                  onClick={() => setShowBulkEdit(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Bulk Edit ({selectedSchedules.length})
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
        <div className="flex-1 overflow-auto">
          <div className="bg-white border">
            <table className="w-full">
              <thead className="bg-gray-50 border-b sticky top-0">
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roadblock</th>
                  {visibleColumns.sov && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SOV</th>}
                  {visibleColumns.adPlays && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Plays</th>}
                  {visibleColumns.scheduleRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule Rate Card</th>}
                  {visibleColumns.discountedScheduleRateCard && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discounted Schedule Rate Card</th>}
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {inventoryData.map((item, inventoryIndex) => {
                  return item.schedules.map((schedule, scheduleIndex) => {
                    const isFirstSchedule = scheduleIndex === 0;
                    const isLastSchedule = scheduleIndex === item.schedules.length - 1;
                    const itemKey = `${inventoryIndex}_${scheduleIndex}`;
                    const isSelected = selectedSchedules.includes(itemKey);
                    
                    return (
                      <tr 
                        key={schedule.id} 
                        className={`${isSelected ? "bg-blue-50" : ""} ${isLastSchedule ? "border-b-2 border-gray-300" : ""}`}
                      >
                        {/* Checkbox - Per Schedule */}
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleSelectItem(inventoryIndex, scheduleIndex)}
                            />
                          </div>
                        </td>
                        
                        {/* Inventory Name - Merged for multiple schedules */}
                        {isFirstSchedule && (
                          <td className="px-4 py-4 bg-gray-50 border-r-2 border-gray-300 vertical-align-middle" rowSpan={item.schedules.length}>
                            <div className="flex items-center h-full">
                              <div>
                                <div className="text-sm font-medium text-gray-900 mb-2">{item.name}</div>
                                <div className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-md border ${getInventoryTypeStyle(item.type)}`}>
                                  {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                                </div>
                              </div>
                            </div>
                          </td>
                        )}
                        
                        {/* Monthly Rate Card - Merged for multiple schedules */}
                        {visibleColumns.monthlyRateCard && isFirstSchedule && (
                          <td className="px-4 py-4 bg-gray-50 border-r-2 border-gray-300 vertical-align-middle" rowSpan={item.schedules.length}>
                            <div className="flex items-center h-full">
                              <span className="text-sm text-gray-900">MYR {item.monthlyRateCard}</span>
                            </div>
                          </td>
                        )}
                        
                        {/* Discounted Monthly Rate Card - Merged for multiple schedules */}
                        {visibleColumns.discountedMonthlyRateCard && isFirstSchedule && (
                          <td className="px-4 py-4 bg-gray-50 border-r-2 border-gray-300 vertical-align-middle" rowSpan={item.schedules.length}>
                            <div className="flex items-center h-full">
                              <span className="text-sm text-gray-900">MYR {item.discountedMonthlyRateCard}</span>
                            </div>
                          </td>
                        )}
                        
                        {/* Discount - Merged for multiple schedules, One per inventory */}
                        {visibleColumns.discount && isFirstSchedule && (
                          <td className="px-4 py-4 bg-gray-50 border-r-2 border-gray-300 vertical-align-middle" rowSpan={item.schedules.length}>
                            <div className="flex items-center justify-center h-full">
                              <div className="flex flex-col items-center space-y-2">
                                <Input
                                  type="text"
                                  value={discountValues[inventoryIndex] || ""}
                                  onChange={(e) => handleInventoryDiscountChange(inventoryIndex, e.target.value)}
                                  className="w-16 text-sm"
                                  placeholder="0"
                                />
                                <Select
                                  value={discountTypes[inventoryIndex] || "percent"}
                                  onValueChange={(value) => handleInventoryDiscountTypeChange(inventoryIndex, value)}
                                >
                                  <SelectTrigger className="w-16 h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="percent">%</SelectItem>
                                    <SelectItem value="amount">USD</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </td>
                        )}
                        
                        {/* Schedules - Per Schedule */}
                        <td className="px-4 py-4 text-sm text-gray-900 w-48 min-w-48">
                          <div>
                            <div className="font-medium mb-2">{schedule.dates}</div>
                            {schedule.timeSlots && schedule.timeSlots.length > 0 && (
                              <div className="space-y-1">
                                {schedule.timeSlots.map((timeSlot, index) => (
                                  <div key={index} className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs inline-block mr-1 mb-1">
                                    {timeSlot}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                        
                        {/* Bonus - Per Schedule */}
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-2">
                            <Select
                              value={schedule.bonusType}
                              onValueChange={(value) => handleBonusTypeChange(inventoryIndex, scheduleIndex, value)}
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
                            {schedule.bonusType === 'SAB' && (
                              <div className="group relative">
                                <Info className="w-4 h-4 text-blue-500 cursor-help" />
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-black text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                  Ensure the inventory is not overlapping with another campaign. Use Availability View to validate.
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                        
                        {/* Roadblock - Per Schedule */}
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-2">
                            {(schedule.bonusType === 'SAB' || schedule.bonusType === 'None') && (
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id={`roadblock-${inventoryIndex}-${scheduleIndex}`}
                                  checked={schedule.isRoadblock || false}
                                  onCheckedChange={(checked) => handleRoadblockChange(inventoryIndex, scheduleIndex, !!checked)}
                                />
                                <Label htmlFor={`roadblock-${inventoryIndex}-${scheduleIndex}`} className="text-xs">
                                  Roadblock
                                </Label>
                              </div>
                            )}
                            {schedule.isRoadblock && hasRoadblockOverlap(inventoryIndex, scheduleIndex) && (
                              <div className="group relative">
                                <span className="text-red-500 text-sm cursor-help">⚠️</span>
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-black text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                  ⚠️ Roadblock may impact existing bookings for this date range.
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                        
                        {/* SOV - Per Schedule */}
                        {visibleColumns.sov && (
                          <td className="px-4 py-4">
                            <Select
                              value={schedule.sov}
                              onValueChange={(value) => handleSOVChange(inventoryIndex, scheduleIndex, value)}
                            >
                              <SelectTrigger className="w-20 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {sovOptions.map((option) => (
                                  <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                        )}
                        
                        {/* Ad Plays - Per Schedule (Read-only, calculated from SOV) */}
                        {visibleColumns.adPlays && (
                          <td className="px-4 py-4">
                            <div className="w-32 text-sm px-3 py-1 bg-gray-50 border rounded text-gray-700">
                              {schedule.adPlays}
                            </div>
                          </td>
                        )}
                        
                        {/* Schedule Rate Card - Per Schedule */}
                        {visibleColumns.scheduleRateCard && (
                          <td className="px-4 py-4">
                            <Input
                              type="text"
                              value={schedule.scheduleRateCard}
                              onChange={(e) => {
                                const value = e.target.value.replace(/[^0-9.]/g, '');
                                handleScheduleFieldUpdate(inventoryIndex, scheduleIndex, 'scheduleRateCard', value);
                                // Auto-calculate proposed price if discount is present
                                const discount = discountValues[inventoryIndex];
                                const discountType = discountTypes[inventoryIndex];
                                if (discount) {
                                  const discountedPrice = calculateDiscountedPrice(value, discount, discountType);
                                  handleScheduleFieldUpdate(inventoryIndex, scheduleIndex, 'discountedScheduleRateCard', discountedPrice);
                                }
                              }}
                              className="w-32 text-sm"
                              placeholder="Enter price"
                            />
                          </td>
                        )}
                        
                        {/* Discounted Schedule Rate Card - Per Schedule */}
                        {visibleColumns.discountedScheduleRateCard && (
                          <td className="px-4 py-4">
                            <Input
                              type="text"
                              value={schedule.discountedScheduleRateCard}
                              onChange={(e) => {
                                const value = e.target.value.replace(/[^0-9.]/g, '');
                                handleScheduleFieldUpdate(inventoryIndex, scheduleIndex, 'discountedScheduleRateCard', value);
                              }}
                              className="w-32 text-sm"
                              placeholder="Enter proposed price"
                            />
                          </td>
                        )}
                        
                        {/* Actions - Per Schedule */}
                        <td className="px-4 py-4">
                          <div className="flex items-center space-x-1">
                            {/* Remove Schedule - Only show if more than 1 schedule */}
                            {item.schedules.length > 1 && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeScheduleFromInventory(inventoryIndex, scheduleIndex)}
                                className="text-red-600 hover:text-red-700 p-1"
                                title="Remove Schedule"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  });
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Side Panel */}
        {showSummary && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
            <div className="absolute right-0 top-0 h-full w-[500px] bg-white shadow-xl">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="text-lg font-semibold">Optimise Summary</h2>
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
                    onClick={saveOptimisation}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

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

        {/* Bulk Edit Dialog */}
        <Dialog open={showBulkEdit} onOpenChange={setShowBulkEdit}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Bulk Edit Schedules</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                Editing {selectedSchedules.length} selected schedules
              </div>
              
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">Current Price</Label>
                  <Input
                    type="text"
                    value={bulkCurrentPrice}
                    onChange={(e) => setBulkCurrentPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="Enter current price"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Discount</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="text"
                      value={bulkDiscountValue}
                      onChange={(e) => setBulkDiscountValue(e.target.value.replace(/[^0-9.]/g, ''))}
                      placeholder="Enter discount"
                      className="flex-1"
                    />
                    <Select value={bulkDiscountType} onValueChange={setBulkDiscountType}>
                      <SelectTrigger className="w-20">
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
                  <Label className="text-sm font-medium">Proposed Price</Label>
                  <Input
                    type="text"
                    value={bulkProposedPrice}
                    onChange={(e) => setBulkProposedPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                    placeholder="Auto-calculated or enter manually"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowBulkEdit(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={applyBulkEdit}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Apply to {selectedSchedules.length} Schedules
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}