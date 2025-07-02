import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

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

export default function SellingTermsPage() {
  const [activeTab, setActiveTab] = useState("proposal-configuration");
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

  const updateBonusConfig = (type: 'sab' | 'gb', field: 'enabled' | 'name', value: boolean | string) => {
    setBonusConfig(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value
      }
    }));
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