import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, ChevronDown } from "lucide-react";

interface CustomFee {
  id: string;
  feeName: string;
  percentage: number;
  chargedOn: string;
  invoiced: boolean;
}

interface SOVOption {
  value: string;
  label: string;
  checked: boolean;
}

export default function SellingTermsPage() {
  const [activeTab, setActiveTab] = useState("rate-card-terms");
  const [customFees, setCustomFees] = useState<CustomFee[]>([
    { id: "1", feeName: "Media Fee 1", percentage: 10, chargedOn: "Media Cost", invoiced: true },
    { id: "2", feeName: "VAT", percentage: 5, chargedOn: "Sub Total", invoiced: true },
    { id: "3", feeName: "SSCL", percentage: 15.30, chargedOn: "Net Total", invoiced: true },
    { id: "4", feeName: "Discount", percentage: -12, chargedOn: "Net Total", invoiced: true },
  ]);

  const [sovOptions, setSovOptions] = useState<SOVOption[]>([
    { value: "2.5", label: "2.5%", checked: true },
    { value: "5", label: "5%", checked: false },
    { value: "15", label: "15%", checked: true },
    { value: "20", label: "20%", checked: false },
    { value: "25", label: "25%", checked: false },
    { value: "50", label: "50%", checked: false },
    { value: "75", label: "75%", checked: false },
    { value: "100", label: "100%", checked: false },
  ]);

  const [rateCardType, setRateCardType] = useState("SOV");
  const [selectedInventory, setSelectedInventory] = useState("Los Angeles Time Square Digi");
  const [selectedSOV, setSelectedSOV] = useState("10%");
  const [showPreview, setShowPreview] = useState(false);

  // Calculate preview totals
  const mediaCost = 100.00;
  const calculateTotals = () => {
    let runningTotal = mediaCost;
    const calculations: Array<{
      name: string;
      percentage: number;
      amount: number;
    }> = [];

    customFees.forEach(fee => {
      const amount = (runningTotal * fee.percentage) / 100;
      calculations.push({
        name: fee.feeName,
        percentage: fee.percentage,
        amount: amount
      });
      runningTotal += amount;
    });

    return { calculations, grandTotal: runningTotal };
  };

  const { calculations, grandTotal } = calculateTotals();

  const addCustomFee = () => {
    const newFee: CustomFee = {
      id: Date.now().toString(),
      feeName: "New Fee",
      percentage: 0,
      chargedOn: "Media Cost",
      invoiced: false
    };
    setCustomFees([...customFees, newFee]);
  };

  const updateCustomFee = (id: string, field: keyof CustomFee, value: any) => {
    setCustomFees(fees => 
      fees.map(fee => 
        fee.id === id ? { ...fee, [field]: value } : fee
      )
    );
  };

  const deleteCustomFee = (id: string) => {
    setCustomFees(fees => fees.filter(fee => fee.id !== id));
  };

  const updateSOVOption = (value: string, checked: boolean) => {
    setSovOptions(options =>
      options.map(option =>
        option.value === value ? { ...option, checked } : option
      )
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-red-600">Selling Term</h1>
            </div>
            <div className="text-sm text-gray-500">
              Configure &gt; <span className="text-red-600">Selling Term</span>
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
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === "selling-terms" && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Selling Terms</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Choose Media Operator
                      </label>
                      <Select defaultValue="ad-interact">
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ad-interact">AD Interact International Sdn Bhd</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Digital Billboard</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              Minimum Number of Hours for Sale
                            </label>
                            <Input placeholder="Enter Number" />
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Classic Billboard</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              Minimum Number of Days for Sale
                            </label>
                            <Input placeholder="Enter Number" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                        Update
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Customized Selling Terms</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Billboard Type
                      </label>
                      <Select defaultValue="classic-transit-train">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="classic-transit-train">Classic - Transit - Train</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Number of Days for Sale
                      </label>
                      <Input placeholder="Enter Number" />
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "rate-card-terms" && (
            <div className="space-y-6">
              {/* Rate Card Terms */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Rate Card Terms</h3>
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Creative Duration
                      </label>
                      <Select defaultValue="10-sec">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10-sec">10 Sec.</SelectItem>
                          <SelectItem value="15-sec">15 Sec.</SelectItem>
                          <SelectItem value="30-sec">30 Sec.</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500 mt-1">Maximum 4 Duration</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rate Card Type
                      </label>
                      <Select value={rateCardType} onValueChange={setRateCardType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SOV">SOV</SelectItem>
                          <SelectItem value="Day Part Groups">Day Part Groups</SelectItem>
                          <SelectItem value="Hourly">Hourly</SelectItem>
                          <SelectItem value="Weekly">Weekly</SelectItem>
                          <SelectItem value="Daily">Daily</SelectItem>
                          <SelectItem value="Discount">Discount</SelectItem>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                          <SelectItem value="Spot">Spot</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Discount Type
                      </label>
                      <Select defaultValue="percentage-base">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage-base">Percentage Base</SelectItem>
                          <SelectItem value="fixed-amount">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* SOV Configuration */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">SOV Configuration</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Inventory
                      </label>
                      <Select value={selectedInventory} onValueChange={setSelectedInventory}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Los Angeles Time Square Digi">Los Angeles Time Square Digi</SelectItem>
                          <SelectItem value="Inventory 11">Inventory 11</SelectItem>
                          <SelectItem value="Inventory 14">Inventory 14</SelectItem>
                          <SelectItem value="Inventory 51">Inventory 51</SelectItem>
                          <SelectItem value="Inventory 3">Inventory 3</SelectItem>
                          <SelectItem value="Inventory 4">Inventory 4</SelectItem>
                          <SelectItem value="Inventory 5">Inventory 5</SelectItem>
                          <SelectItem value="Inventory 6">Inventory 6</SelectItem>
                          <SelectItem value="Inventory 7">Inventory 7</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select SOV
                      </label>
                      <Select value={selectedSOV} onValueChange={setSelectedSOV}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10%">10%</SelectItem>
                          <SelectItem value="15%">15%</SelectItem>
                          <SelectItem value="20%">20%</SelectItem>
                          <SelectItem value="25%">25%</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500 mt-1">Maximum 4 SOV</p>
                      
                      {/* SOV Options Grid */}
                      <div className="mt-4 p-4 bg-gray-50 rounded border">
                        <p className="text-xs text-gray-600 mb-3">
                          By default the inventory will follow 10% SOV i.e. one spot every loop
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {sovOptions.map((option) => (
                            <div key={option.value} className="flex items-center space-x-2">
                              <Checkbox
                                checked={option.checked}
                                onCheckedChange={(checked) => updateSOVOption(option.value, !!checked)}
                              />
                              <label className="text-sm">{option.label}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Custom Fees */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Custom Fees</h3>
                    <Button 
                      onClick={addCustomFee}
                      className="bg-red-600 hover:bg-red-700 text-white px-6"
                    >
                      Add
                    </Button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3 font-medium text-gray-700">Fee Name</th>
                          <th className="text-left p-3 font-medium text-gray-700">Percentage</th>
                          <th className="text-left p-3 font-medium text-gray-700">Charged on</th>
                          <th className="text-left p-3 font-medium text-gray-700">Invoiced (?)</th>
                          <th className="text-left p-3 font-medium text-gray-700">Action</th>
                          <th className="text-left p-3 font-medium text-gray-700">Preview</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customFees.map((fee) => (
                          <tr key={fee.id} className="border-b">
                            <td className="p-3">
                              <Input
                                value={fee.feeName}
                                onChange={(e) => updateCustomFee(fee.id, 'feeName', e.target.value)}
                                className="w-full"
                              />
                            </td>
                            <td className="p-3">
                              <Input
                                type="number"
                                value={fee.percentage}
                                onChange={(e) => updateCustomFee(fee.id, 'percentage', parseFloat(e.target.value) || 0)}
                                className="w-20"
                              />
                            </td>
                            <td className="p-3">
                              <Select
                                value={fee.chargedOn}
                                onValueChange={(value) => updateCustomFee(fee.id, 'chargedOn', value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Media Cost">Media Cost</SelectItem>
                                  <SelectItem value="Sub Total">Sub Total</SelectItem>
                                  <SelectItem value="Net Total">Net Total</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-3">
                              <Checkbox
                                checked={fee.invoiced}
                                onCheckedChange={(checked) => updateCustomFee(fee.id, 'invoiced', !!checked)}
                              />
                            </td>
                            <td className="p-3">
                              <Button
                                onClick={() => deleteCustomFee(fee.id)}
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                            <td className="p-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowPreview(!showPreview)}
                              >
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Preview Calculation */}
                  {showPreview && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-3">Preview</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Media Cost</span>
                          <span>USD {mediaCost.toFixed(2)}</span>
                        </div>
                        {calculations.map((calc, index) => (
                          <div key={index} className="flex justify-between">
                            <span>{calc.name} ({calc.percentage}%)</span>
                            <span>USD {calc.amount.toFixed(2)}</span>
                          </div>
                        ))}
                        <hr className="my-2" />
                        <div className="flex justify-between font-medium">
                          <span>Grand Total</span>
                          <span>USD {grandTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 mt-4">
                    Fees created above will be applied on your proposals and programmatic campaigns. 
                    You can change them on campaign level if required. Custom Fees created with negative values, 
                    example: (-5) will be deducted from respective mapped unit.
                  </p>

                  <div className="flex justify-end mt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "proposal-configuration" && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Proposal Configuration</h3>
                  <p className="text-gray-600">Proposal configuration settings will be implemented here.</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}