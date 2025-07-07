import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { InfoIcon, Plus, Trash2, ChevronUp, Download, Search, Check } from "lucide-react";

interface BonusConfig {
  sab: {
    enabled: boolean;
    name: string;
  };
  gb: {
    enabled: boolean;
    name: string;
  };
}

interface RateCardTerms {
  creativeDuration: string;
  defaultDuration: string;
  rateCardType: string[];
  customRateCardTerms: {
    inventoryType: string;
    selectInventory: string;
    rateCardType: string;
  };
  customFees: {
    id: string;
    name: string;
    percentage: string;
    chargedOn: string;
    invoice: boolean;
  }[];
}

interface SOVConfiguration {
  selectedBillboardType: string;
  selectedInventories: string[];
  selectedSOVPercentages: string[];
  searchTerm: string;
  configurations: {
    id: string;
    billboardType: string;
    inventory: string;
    sovPercentages: string[];
    createdAt: Date;
  }[];
}

export default function SellingTermsPage() {
  const [activeTab, setActiveTab] = useState("sov-configuration");
  const [bonusConfig, setBonusConfig] = useState<BonusConfig>({
    sab: {
      enabled: true,
      name: "SAB"
    },
    gb: {
      enabled: true,
      name: "GB"
    }
  });

  const [rateCardTerms, setRateCardTerms] = useState<RateCardTerms>({
    creativeDuration: "10 Sec",
    defaultDuration: "10 Sec",
    rateCardType: ["Monthly", "Weekly", "Daily", "Hourly"],
    customRateCardTerms: {
      inventoryType: "",
      selectInventory: "",
      rateCardType: ""
    },
    customFees: [
      {
        id: "1",
        name: "Media Fee",
        percentage: "5",
        chargedOn: "Media Cost",
        invoice: true
      }
    ]
  });

  const [sovConfig, setSOVConfig] = useState<SOVConfiguration>({
    selectedBillboardType: "",
    selectedInventories: [],
    selectedSOVPercentages: [],
    searchTerm: "",
    configurations: [
      {
        id: "1",
        billboardType: "Digital",
        inventory: "Digital Billboard 001",
        sovPercentages: ["10%", "20%"],
        createdAt: new Date("2025-01-06")
      },
      {
        id: "2",
        billboardType: "Digital",
        inventory: "Digital Billboard 002",
        sovPercentages: ["5%", "15%"],
        createdAt: new Date("2025-01-06")
      },
      {
        id: "3",
        billboardType: "Transit",
        inventory: "Transit Stop 001",
        sovPercentages: ["25%"],
        createdAt: new Date("2025-01-05")
      }
    ]
  });

  const [showPreview, setShowPreview] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const updateBonusConfig = (type: 'sab' | 'gb', field: 'enabled' | 'name', value: boolean | string) => {
    setBonusConfig(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value
      }
    }));
  };

  const addCustomFee = () => {
    const newFee = {
      id: Date.now().toString(),
      name: "",
      percentage: "",
      chargedOn: "",
      invoice: false
    };
    setRateCardTerms(prev => ({
      ...prev,
      customFees: [...prev.customFees, newFee]
    }));
  };

  const removeCustomFee = (id: string) => {
    setRateCardTerms(prev => ({
      ...prev,
      customFees: prev.customFees.filter(fee => fee.id !== id)
    }));
  };

  const updateCustomFee = (id: string, field: string, value: string | boolean) => {
    setRateCardTerms(prev => ({
      ...prev,
      customFees: prev.customFees.map(fee => 
        fee.id === id ? { ...fee, [field]: value } : fee
      )
    }));
  };

  const toggleRateCardType = (type: string) => {
    setRateCardTerms(prev => ({
      ...prev,
      rateCardType: prev.rateCardType.includes(type)
        ? prev.rateCardType.filter(t => t !== type)
        : [...prev.rateCardType, type]
    }));
  };

  // SOV Configuration Helper Functions
  const billboardTypes = ["Digital", "Transit", "Retail", "Audio", "Street Furniture"];
  const sovPercentages = ["2.5%", "5%", "10%", "20%", "25%", "30%", "40%", "50%"];
  
  const getInventoriesByType = (type: string) => {
    const inventoryMap: Record<string, string[]> = {
      "Digital": ["Digital Billboard 001", "Digital Billboard 002", "Digital Billboard 003", "Digital LED Screen 101", "Digital Display 201"],
      "Transit": ["Transit Stop 001", "Transit Stop 002", "Bus Shelter 101", "Metro Station 201", "Airport Display 301"],
      "Retail": ["Mall Display 001", "Shopping Center 101", "Store Window 201", "Retail Screen 301", "Point of Sale 401"],
      "Audio": ["Radio Spot 001", "Audio Streaming 101", "Podcast Ad 201", "Store Audio 301", "Transit Audio 401"],
      "Street Furniture": ["Bus Stop 001", "Bench Display 101", "Kiosk Screen 201", "Phone Booth 301", "Street Sign 401"]
    };
    return inventoryMap[type] || [];
  };

  const filteredInventories = getInventoriesByType(sovConfig.selectedBillboardType)?.filter(inventory =>
    inventory.toLowerCase().includes(sovConfig.searchTerm.toLowerCase())
  ) || [];

  const toggleInventorySelection = (inventory: string) => {
    setSOVConfig(prev => ({
      ...prev,
      selectedInventories: prev.selectedInventories.includes(inventory)
        ? prev.selectedInventories.filter(i => i !== inventory)
        : [...prev.selectedInventories, inventory]
    }));
  };

  const selectAllInventories = () => {
    const allInventories = getInventoriesByType(sovConfig.selectedBillboardType);
    setSOVConfig(prev => ({
      ...prev,
      selectedInventories: [...allInventories]
    }));
  };

  const unselectAllInventories = () => {
    setSOVConfig(prev => ({
      ...prev,
      selectedInventories: []
    }));
  };

  const toggleSOVPercentage = (percentage: string) => {
    setSOVConfig(prev => ({
      ...prev,
      selectedSOVPercentages: prev.selectedSOVPercentages.includes(percentage)
        ? prev.selectedSOVPercentages.filter(p => p !== percentage)
        : [...prev.selectedSOVPercentages, percentage]
    }));
  };

  const selectAllSOVPercentages = () => {
    setSOVConfig(prev => ({
      ...prev,
      selectedSOVPercentages: [...sovPercentages]
    }));
  };

  const unselectAllSOVPercentages = () => {
    setSOVConfig(prev => ({
      ...prev,
      selectedSOVPercentages: []
    }));
  };

  const handleSOVUpdate = () => {
    if (sovConfig.selectedBillboardType && sovConfig.selectedInventories.length > 0 && sovConfig.selectedSOVPercentages.length > 0) {
      const newConfigs = sovConfig.selectedInventories.map(inventory => ({
        id: `${Date.now()}-${inventory}`,
        billboardType: sovConfig.selectedBillboardType,
        inventory: inventory,
        sovPercentages: [...sovConfig.selectedSOVPercentages],
        createdAt: new Date()
      }));
      
      setSOVConfig(prev => ({
        ...prev,
        configurations: [...prev.configurations, ...newConfigs],
        selectedBillboardType: "",
        selectedInventories: [],
        selectedSOVPercentages: [],
        searchTerm: ""
      }));
      
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    }
  };

  const downloadSOVSummary = () => {
    const csvContent = [
      "Billboard Type,Inventory,SOV Percentages,Created Date",
      ...sovConfig.configurations.map(config => 
        `${config.billboardType},${config.inventory},"${config.sovPercentages.join(', ')}",${config.createdAt.toLocaleDateString()}`
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sov-configuration-summary.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-red-600">Selling Terms</h1>
            </div>
            <div className="text-sm text-gray-500">
              Configuration &gt; <span className="text-red-600">Selling Terms</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-200 px-6">
          <div className="flex space-x-0">
            <button
              onClick={() => setActiveTab("selling-terms")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === "selling-terms"
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Selling Terms
            </button>
            <button
              onClick={() => setActiveTab("rate-card-terms")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === "rate-card-terms"
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Rate Card Terms
            </button>
            <button
              onClick={() => setActiveTab("proposal-configuration")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === "proposal-configuration"
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Proposal Configuration
            </button>
            <button
              onClick={() => setActiveTab("sov-configuration")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === "sov-configuration"
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              SOV Configuration
            </button>
            <button
              onClick={() => setActiveTab("bonus-workflow")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                activeTab === "bonus-workflow"
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Bonus Workflow
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === "selling-terms" && (
            <div className="max-w-4xl">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No data available</p>
                    <p className="text-gray-400 text-sm mt-2">This section is currently empty</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "rate-card-terms" && (
            <div className="max-w-4xl space-y-6">
              {/* Rate Card Terms Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-gray-800">Rate Card Terms</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-3 gap-6">
                    {/* Creative Duration */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Creative Duration</Label>
                      <Select value={rateCardTerms.creativeDuration} onValueChange={(value) => 
                        setRateCardTerms(prev => ({ ...prev, creativeDuration: value }))
                      }>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10 Sec">10 Sec</SelectItem>
                          <SelectItem value="15 Sec">15 Sec</SelectItem>
                          <SelectItem value="30 Sec">30 Sec</SelectItem>
                          <SelectItem value="60 Sec">60 Sec</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Default Duration */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Default duration</Label>
                      <Select value={rateCardTerms.defaultDuration} onValueChange={(value) => 
                        setRateCardTerms(prev => ({ ...prev, defaultDuration: value }))
                      }>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10 Sec">10 Sec</SelectItem>
                          <SelectItem value="15 Sec">15 Sec</SelectItem>
                          <SelectItem value="30 Sec">30 Sec</SelectItem>
                          <SelectItem value="60 Sec">60 Sec</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Rate Card Type */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Rate Card Type</Label>
                      <Select>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="% CheckOut" />
                        </SelectTrigger>
                        <SelectContent>
                          <div className="p-2 space-y-2">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="select-all"
                                checked={rateCardTerms.rateCardType.length === 6}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setRateCardTerms(prev => ({ 
                                      ...prev, 
                                      rateCardType: ["Monthly", "Weekly", "Daily", "Hourly", "Day Part Groups", "Discount"]
                                    }));
                                  } else {
                                    setRateCardTerms(prev => ({ ...prev, rateCardType: [] }));
                                  }
                                }}
                              />
                              <Label htmlFor="select-all" className="text-sm font-medium">Select All</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="unselect-all"
                                checked={rateCardTerms.rateCardType.length === 0}
                                onCheckedChange={() => {
                                  setRateCardTerms(prev => ({ ...prev, rateCardType: [] }));
                                }}
                              />
                              <Label htmlFor="unselect-all" className="text-sm">Unselect All</Label>
                            </div>
                            <hr className="my-2" />
                            {["Monthly", "Weekly", "Daily", "Hourly", "Day Part Groups", "Discount"].map((type) => (
                              <div key={type} className="flex items-center space-x-2">
                                <Checkbox
                                  id={type}
                                  checked={rateCardTerms.rateCardType.includes(type)}
                                  onCheckedChange={() => toggleRateCardType(type)}
                                />
                                <Label htmlFor={type} className="text-sm">{type}</Label>
                              </div>
                            ))}
                          </div>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex justify-end">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Customized Rate Card Terms */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-gray-800">Customized Rate Card Terms</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-3 gap-6">
                    {/* Inventory Type */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Inventory Type</Label>
                      <Select value={rateCardTerms.customRateCardTerms.inventoryType} onValueChange={(value) => 
                        setRateCardTerms(prev => ({ 
                          ...prev, 
                          customRateCardTerms: { ...prev.customRateCardTerms, inventoryType: value }
                        }))
                      }>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose an inventory type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="digital">Digital</SelectItem>
                          <SelectItem value="classic">Classic</SelectItem>
                          <SelectItem value="transit">Transit</SelectItem>
                          <SelectItem value="retail">Retail</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Select Inventory */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Select Inventory</Label>
                      <Select value={rateCardTerms.customRateCardTerms.selectInventory} onValueChange={(value) => 
                        setRateCardTerms(prev => ({ 
                          ...prev, 
                          customRateCardTerms: { ...prev.customRateCardTerms, selectInventory: value }
                        }))
                      }>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose an inventory" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="inventory1">Inventory 1</SelectItem>
                          <SelectItem value="inventory2">Inventory 2</SelectItem>
                          <SelectItem value="inventory3">Inventory 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Rate Card Type */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Rate Card Type</Label>
                      <Select value={rateCardTerms.customRateCardTerms.rateCardType} onValueChange={(value) => 
                        setRateCardTerms(prev => ({ 
                          ...prev, 
                          customRateCardTerms: { ...prev.customRateCardTerms, rateCardType: value }
                        }))
                      }>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="hourly">Hourly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex justify-end">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Custom Fees */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg text-gray-800">Custom Fees</CardTitle>
                  <Button onClick={addCustomFee} className="bg-red-600 hover:bg-red-700 text-white">
                    Add
                  </Button>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Table Header */}
                    <div className="grid grid-cols-6 gap-4 pb-2 border-b border-gray-200">
                      <div className="text-sm font-medium text-gray-700">Name</div>
                      <div className="text-sm font-medium text-gray-700">Percentage</div>
                      <div className="text-sm font-medium text-gray-700">Charged on</div>
                      <div className="text-sm font-medium text-gray-700">Invoice(?)</div>
                      <div className="text-sm font-medium text-gray-700">Action</div>
                      <div className="text-sm font-medium text-gray-700">Preview</div>
                    </div>

                    {/* Custom Fee Rows */}
                    {rateCardTerms.customFees.map((fee, index) => (
                      <div key={fee.id} className="grid grid-cols-6 gap-4 items-center py-2 border-b border-gray-100">
                        <Input
                          value={fee.name}
                          onChange={(e) => updateCustomFee(fee.id, "name", e.target.value)}
                          placeholder="Fee name"
                          className="w-full"
                        />
                        <div className="flex items-center space-x-1">
                          <Input
                            value={fee.percentage}
                            onChange={(e) => updateCustomFee(fee.id, "percentage", e.target.value)}
                            placeholder="5"
                            className="w-16"
                          />
                          <span className="text-sm text-gray-500">%</span>
                        </div>
                        <Select value={fee.chargedOn} onValueChange={(value) => updateCustomFee(fee.id, "chargedOn", value)}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Media Cost">Media Cost</SelectItem>
                            <SelectItem value="Total Cost">Total Cost</SelectItem>
                            <SelectItem value="Net Amount">Net Amount</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`invoice-${fee.id}`}
                            checked={fee.invoice}
                            onCheckedChange={(checked) => updateCustomFee(fee.id, "invoice", checked)}
                          />
                          <Label htmlFor={`invoice-${fee.id}`} className="text-sm">Invoice</Label>
                        </div>
                        <Button
                          onClick={() => removeCustomFee(fee.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() => setShowPreview(!showPreview)}
                            variant="ghost"
                            size="sm"
                            className="text-gray-600"
                          >
                            <ChevronUp className={`w-4 h-4 transition-transform ${showPreview ? 'rotate-180' : ''}`} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Preview Section */}
                  {showPreview && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-gray-800 mb-3">Preview</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Media Cost</span>
                          <span>MYR 100.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Media Fee (5%)</span>
                          <span>MYR 5</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Sub-Total</span>
                          <span>MYR 105</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Grand Total</span>
                          <span>MYR 105</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Platform Fee (%)</span>
                          <span>MYR 15.75</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Net Total</span>
                          <span>MYR 120.75</span>
                        </div>
                        <div className="flex justify-between">
                          <span>SST 8</span>
                          <span>MYR 7.245</span>
                        </div>
                        <hr className="my-2" />
                        <div className="flex justify-between font-medium">
                          <span>Grand Total</span>
                          <span>MYR 127.995</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex justify-end">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Footer Note */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-600">
                  Fees created above will be applied on your proposals and programmatic campaigns. You can change them on campaign level if required.
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  custom_fees_created_with_negative_values_respected_but_expected_mapped_unit
                </p>
              </div>
            </div>
          )}

          {activeTab === "sov-configuration" && (
            <div className="max-w-4xl space-y-6">
              {/* Success Message */}
              {showSuccessMessage && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-green-800 font-medium">SOV Configuration updated successfully!</span>
                </div>
              )}

              {/* SOV Configuration Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-gray-800">SOV Configuration</CardTitle>
                  <p className="text-sm text-gray-600">Configure Share of Voice (SOV) percentages for different billboard types and inventories.</p>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {/* Billboard Type Selection */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Select Billboard Type</Label>
                      <Select value={sovConfig.selectedBillboardType} onValueChange={(value) => 
                        setSOVConfig(prev => ({ ...prev, selectedBillboardType: value, selectedInventories: [], searchTerm: "" }))
                      }>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose a billboard type" />
                        </SelectTrigger>
                        <SelectContent>
                          {billboardTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Inventory Selection */}
                    {sovConfig.selectedBillboardType && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Select Inventories</Label>
                        <Select>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={sovConfig.selectedInventories.length > 0 ? `${sovConfig.selectedInventories.length} inventories selected` : "Select inventories"} />
                          </SelectTrigger>
                          <SelectContent>
                            <div className="p-2 space-y-2">
                              <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="Search inventories..."
                                  value={sovConfig.searchTerm}
                                  onChange={(e) => setSOVConfig(prev => ({ ...prev, searchTerm: e.target.value }))}
                                  className="pl-10"
                                />
                              </div>
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="select-all-inventories"
                                  checked={(sovConfig.selectedInventories?.length || 0) === (getInventoriesByType(sovConfig.selectedBillboardType)?.length || 0)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      selectAllInventories();
                                    } else {
                                      unselectAllInventories();
                                    }
                                  }}
                                />
                                <Label htmlFor="select-all-inventories" className="text-sm font-medium">Select All</Label>
                              </div>
                              <hr className="my-2" />
                              <div className="max-h-40 overflow-y-auto space-y-2">
                                {filteredInventories.length > 0 ? (
                                  filteredInventories.map((inventory) => (
                                    <div key={inventory} className="flex items-center space-x-2">
                                      <Checkbox
                                        id={inventory}
                                        checked={sovConfig.selectedInventories?.includes(inventory) || false}
                                        onCheckedChange={() => toggleInventorySelection(inventory)}
                                      />
                                      <Label htmlFor={inventory} className="text-sm cursor-pointer">
                                        {inventory}
                                      </Label>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-sm text-gray-500">No inventories found</p>
                                )}
                              </div>
                            </div>
                          </SelectContent>
                        </Select>
                        {(sovConfig.selectedInventories?.length || 0) > 0 && (
                          <div className="text-sm text-blue-600">
                            {sovConfig.selectedInventories?.length || 0} inventory(ies) selected
                          </div>
                        )}
                      </div>
                    )}

                    {/* SOV Percentage Selection */}
                    {(sovConfig.selectedInventories?.length || 0) > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Select SOV Percentages</Label>
                        <Select>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={(sovConfig.selectedSOVPercentages?.length || 0) > 0 ? `${sovConfig.selectedSOVPercentages?.length || 0} SOV percentages selected` : "Select SOV percentages"} />
                          </SelectTrigger>
                          <SelectContent>
                            <div className="p-2 space-y-2">
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="select-all-sov"
                                  checked={(sovConfig.selectedSOVPercentages?.length || 0) === sovPercentages.length}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      selectAllSOVPercentages();
                                    } else {
                                      unselectAllSOVPercentages();
                                    }
                                  }}
                                />
                                <Label htmlFor="select-all-sov" className="text-sm font-medium">Select All</Label>
                              </div>
                              <hr className="my-2" />
                              <div className="space-y-2">
                                {sovPercentages.map((percentage) => (
                                  <div key={percentage} className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`sov-${percentage}`}
                                      checked={sovConfig.selectedSOVPercentages?.includes(percentage) || false}
                                      onCheckedChange={() => toggleSOVPercentage(percentage)}
                                    />
                                    <Label htmlFor={`sov-${percentage}`} className="text-sm cursor-pointer">
                                      {percentage}
                                    </Label>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </SelectContent>
                        </Select>
                        {(sovConfig.selectedSOVPercentages?.length || 0) > 0 && (
                          <div className="text-sm text-blue-600">
                            {sovConfig.selectedSOVPercentages?.length || 0} SOV percentage(s) selected
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 flex justify-end">
                    <Button 
                      onClick={handleSOVUpdate}
                      disabled={!sovConfig.selectedBillboardType || sovConfig.selectedInventories?.length === 0 || sovConfig.selectedSOVPercentages?.length === 0}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                    >
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* SOV Configuration Summary */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg text-gray-800">SOV Configuration Summary</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">Overview of all billboard SOV configurations</p>
                  </div>
                  <Button 
                    onClick={downloadSOVSummary}
                    variant="outline"
                    className="flex items-center space-x-2"
                    disabled={sovConfig.configurations.length === 0}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </Button>
                </CardHeader>
                <CardContent className="p-6">
                  {sovConfig.configurations?.length > 0 ? (
                    <div className="space-y-4">
                      {/* Table Header */}
                      <div className="grid grid-cols-4 gap-4 pb-2 border-b border-gray-200 font-medium text-sm text-gray-700">
                        <div>Billboard Type</div>
                        <div>Inventory</div>
                        <div>SOV Percentages</div>
                        <div>Created Date</div>
                      </div>

                      {/* Table Rows */}
                      {sovConfig.configurations.map((config) => (
                        <div key={config.id} className="grid grid-cols-4 gap-4 py-3 border-b border-gray-100 text-sm">
                          <div className="font-medium text-gray-900">{config.billboardType}</div>
                          <div className="text-gray-600 font-medium">{config.inventory}</div>
                          <div className="flex flex-wrap gap-1">
                            {config.sovPercentages.map((percentage, index) => (
                              <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 font-medium">
                                {percentage}
                              </span>
                            ))}
                          </div>
                          <div className="text-gray-600">{config.createdAt.toLocaleDateString()}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-lg">No SOV configurations yet</p>
                      <p className="text-gray-400 text-sm mt-2">Configure your first SOV setting above</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "proposal-configuration" && (
            <div className="max-w-4xl">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Proposal Configuration</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="proposal-validity" className="text-sm font-medium text-gray-700">
                        Proposal Validity (Days)
                      </Label>
                      <Input 
                        id="proposal-validity"
                        type="number" 
                        defaultValue="7" 
                        className="mt-1 max-w-xs"
                      />
                    </div>

                    <div>
                      <Label htmlFor="direct-deals-validity" className="text-sm font-medium text-gray-700">
                        Direct Deals Validity (Days)
                      </Label>
                      <Input 
                        id="direct-deals-validity"
                        type="number" 
                        defaultValue="0" 
                        className="mt-1 max-w-xs"
                      />
                    </div>

                    <div>
                      <Label htmlFor="negotiation-expiry" className="text-sm font-medium text-gray-700">
                        Negotiation Expiry (Days)
                      </Label>
                      <Input 
                        id="negotiation-expiry"
                        type="number" 
                        defaultValue="14" 
                        className="mt-1 max-w-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button className="bg-red-600 hover:bg-red-700 text-white px-8">
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "bonus-workflow" && (
            <div className="max-w-4xl">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Bonus Workflow Configuration</CardTitle>
                  <p className="text-sm text-gray-600">Configure bonus types and their settings for campaign scheduling</p>
                </CardHeader>
                <CardContent className="p-6 space-y-8">
                  {/* SAB Configuration */}
                  <div className="border rounded-lg p-6 bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-medium text-gray-900">Space Available Bonus (SAB)</h3>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-sm">
                                This schedule will play only if the inventory slot is not occupied by higher-priority content (e.g., direct or programmatic bookings). SAB slots are not guaranteed, not reserved, and are billed only if delivered. Ideal for offering extra value or filling unused inventory without reservation.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        checked={bonusConfig.sab.enabled}
                        onCheckedChange={(checked) => updateBonusConfig('sab', 'enabled', checked)}
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="sab-name" className="text-sm font-medium text-gray-700">
                          Custom Terminology
                        </Label>
                        <Input
                          id="sab-name"
                          value={bonusConfig.sab.name}
                          onChange={(e) => updateBonusConfig('sab', 'name', e.target.value)}
                          placeholder="e.g., Charity Bonus, Community Bonus"
                          className="mt-1 max-w-sm"
                          disabled={!bonusConfig.sab.enabled}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Customize the display name for this bonus type
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* GB Configuration */}
                  <div className="border rounded-lg p-6 bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-medium text-gray-900">Guaranteed Bonus (GB)</h3>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <InfoIcon className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-sm">
                                This schedule is treated as guaranteed delivery, even if offered at zero cost or a discounted rate. GB slots are reserved, tracked, included in campaign reporting, and always appear in invoicing and Proof of Play logs. Use GB to fulfill make-goods or negotiated bonus obligations.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        checked={bonusConfig.gb.enabled}
                        onCheckedChange={(checked) => updateBonusConfig('gb', 'enabled', checked)}
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="gb-name" className="text-sm font-medium text-gray-700">
                          Custom Terminology
                        </Label>
                        <Input
                          id="gb-name"
                          value={bonusConfig.gb.name}
                          onChange={(e) => updateBonusConfig('gb', 'name', e.target.value)}
                          placeholder="e.g., Make-Good Bonus, Guaranteed Extra"
                          className="mt-1 max-w-sm"
                          disabled={!bonusConfig.gb.enabled}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Customize the display name for this bonus type
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Status Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">Configuration Summary</h4>
                    <div className="space-y-1 text-sm">
                      <p className="text-blue-800">
                        <span className="font-medium">{bonusConfig.sab.name}:</span> {bonusConfig.sab.enabled ? 'Enabled' : 'Disabled'}
                      </p>
                      <p className="text-blue-800">
                        <span className="font-medium">{bonusConfig.gb.name}:</span> {bonusConfig.gb.enabled ? 'Enabled' : 'Disabled'}
                      </p>
                      <p className="text-blue-700 mt-2 text-xs">
                        These settings will affect the available options in the Optimise page Bonus Workflow dropdown.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button className="bg-red-600 hover:bg-red-700 text-white px-8">
                      Save Configuration
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}