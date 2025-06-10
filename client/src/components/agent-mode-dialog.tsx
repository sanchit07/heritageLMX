import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface AgentModeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (preferences: ProposalPreferences) => void;
  currentPreferences?: ProposalPreferences;
}

export interface ProposalPreferences {
  customizeSlides: {
    titlePage: boolean;
    overviewOfCampaign: boolean;
    inventorySummaryCity: boolean;
    billboardDetails: boolean;
    inventorySummaryFormat: boolean;
    costBreakdownOOH: boolean;
    classicBillboardSchedule: boolean;
    digitalBillboardSchedule: boolean;
    potentialAudienceSummary: boolean;
    mobileSummaryCards: boolean;
    poiCards: boolean;
  };
  overviewOfCampaign: {
    ageGroup: boolean;
    audienceSegment: boolean;
    selectedInventory: boolean;
    gender: boolean;
    impressions: boolean;
    uniqueReach: boolean;
    averageFrequency: boolean;
    cpm: boolean;
    companyName: boolean;
    dealType: boolean;
    brandAndProduct: boolean;
  };
  costBreakdownOOH: {
    otherCosts: boolean;
    contentManagementFees: boolean;
    productionFees: boolean;
    platformFees: boolean;
    gst: boolean;
  };
  billboardSummary: {
    preferredFormats: boolean;
    contentBrandExclusion: boolean;
    performance: boolean;
    illumination: boolean;
    siteCode: boolean;
    category: boolean;
    boardFacing: boolean;
    customPois: boolean;
  };
}

const defaultPreferences: ProposalPreferences = {
  customizeSlides: {
    titlePage: true,
    overviewOfCampaign: true,
    inventorySummaryCity: true,
    billboardDetails: true,
    inventorySummaryFormat: true,
    costBreakdownOOH: true,
    classicBillboardSchedule: true,
    digitalBillboardSchedule: true,
    potentialAudienceSummary: true,
    mobileSummaryCards: false,
    poiCards: false,
  },
  overviewOfCampaign: {
    ageGroup: true,
    audienceSegment: true,
    selectedInventory: true,
    gender: true,
    impressions: true,
    uniqueReach: true,
    averageFrequency: true,
    cpm: true,
    companyName: true,
    dealType: true,
    brandAndProduct: true,
  },
  costBreakdownOOH: {
    otherCosts: true,
    contentManagementFees: true,
    productionFees: true,
    platformFees: true,
    gst: true,
  },
  billboardSummary: {
    preferredFormats: true,
    contentBrandExclusion: true,
    performance: true,
    illumination: true,
    siteCode: true,
    category: true,
    boardFacing: true,
    customPois: true,
  },
};

export function AgentModeDialog({ open, onOpenChange, onSave, currentPreferences }: AgentModeDialogProps) {
  const [preferences, setPreferences] = useState<ProposalPreferences>(
    currentPreferences || defaultPreferences
  );

  const handleSave = () => {
    onSave(preferences);
    onOpenChange(false);
  };

  const updatePreference = (section: keyof ProposalPreferences, field: string, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Proposal Preferences - Agent Mode</DialogTitle>
          <p className="text-sm text-gray-600">
            Generate proposal based on selected filtration
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customize Slides Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-sm">📄</span>
              </div>
              <h3 className="text-lg font-semibold text-blue-600">Customize Slides</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-4 pl-8">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="titlePage"
                    checked={preferences.customizeSlides.titlePage}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'titlePage', !!checked)}
                  />
                  <Label htmlFor="titlePage" className="text-sm">Title Page</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="billboardDetails"
                    checked={preferences.customizeSlides.billboardDetails}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'billboardDetails', !!checked)}
                  />
                  <Label htmlFor="billboardDetails" className="text-sm">Billboard Details</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="classicBillboardSchedule"
                    checked={preferences.customizeSlides.classicBillboardSchedule}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'classicBillboardSchedule', !!checked)}
                  />
                  <Label htmlFor="classicBillboardSchedule" className="text-sm">Classic Billboard Schedule</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="mobileSummaryCards"
                    checked={preferences.customizeSlides.mobileSummaryCards}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'mobileSummaryCards', !!checked)}
                  />
                  <Label htmlFor="mobileSummaryCards" className="text-sm">Mobile Summary Cards</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="overviewOfCampaign"
                    checked={preferences.customizeSlides.overviewOfCampaign}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'overviewOfCampaign', !!checked)}
                  />
                  <Label htmlFor="overviewOfCampaign" className="text-sm">Overview of Campaign</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="inventorySummaryFormat"
                    checked={preferences.customizeSlides.inventorySummaryFormat}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'inventorySummaryFormat', !!checked)}
                  />
                  <Label htmlFor="inventorySummaryFormat" className="text-sm">Inventory Summary Format</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="digitalBillboardSchedule"
                    checked={preferences.customizeSlides.digitalBillboardSchedule}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'digitalBillboardSchedule', !!checked)}
                  />
                  <Label htmlFor="digitalBillboardSchedule" className="text-sm">Digital Billboard Schedule</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="poiCards"
                    checked={preferences.customizeSlides.poiCards}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'poiCards', !!checked)}
                  />
                  <Label htmlFor="poiCards" className="text-sm">POI Cards</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="inventorySummaryCity"
                    checked={preferences.customizeSlides.inventorySummaryCity}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'inventorySummaryCity', !!checked)}
                  />
                  <Label htmlFor="inventorySummaryCity" className="text-sm">Inventory Summary - City</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="costBreakdownOOH"
                    checked={preferences.customizeSlides.costBreakdownOOH}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'costBreakdownOOH', !!checked)}
                  />
                  <Label htmlFor="costBreakdownOOH" className="text-sm">Cost Breakdown of OOH</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="potentialAudienceSummary"
                    checked={preferences.customizeSlides.potentialAudienceSummary}
                    onCheckedChange={(checked) => updatePreference('customizeSlides', 'potentialAudienceSummary', !!checked)}
                  />
                  <Label htmlFor="potentialAudienceSummary" className="text-sm">Potential Audience Summary</Label>
                </div>
              </div>
            </div>
          </div>

          {/* Overview of Campaign Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-sm">📊</span>
              </div>
              <h3 className="text-lg font-semibold text-blue-600">Overview of Campaign</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-4 pl-8">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ageGroup"
                    checked={preferences.overviewOfCampaign.ageGroup}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'ageGroup', !!checked)}
                  />
                  <Label htmlFor="ageGroup" className="text-sm">Age Group</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="gender"
                    checked={preferences.overviewOfCampaign.gender}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'gender', !!checked)}
                  />
                  <Label htmlFor="gender" className="text-sm">Gender</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="averageFrequency"
                    checked={preferences.overviewOfCampaign.averageFrequency}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'averageFrequency', !!checked)}
                  />
                  <Label htmlFor="averageFrequency" className="text-sm">Average Frequency</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="dealType"
                    checked={preferences.overviewOfCampaign.dealType}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'dealType', !!checked)}
                  />
                  <Label htmlFor="dealType" className="text-sm">Deal Type</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="audienceSegment"
                    checked={preferences.overviewOfCampaign.audienceSegment}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'audienceSegment', !!checked)}
                  />
                  <Label htmlFor="audienceSegment" className="text-sm">Audience Segment</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="impressions"
                    checked={preferences.overviewOfCampaign.impressions}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'impressions', !!checked)}
                  />
                  <Label htmlFor="impressions" className="text-sm">Impressions</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="cpm"
                    checked={preferences.overviewOfCampaign.cpm}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'cpm', !!checked)}
                  />
                  <Label htmlFor="cpm" className="text-sm">CPM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="brandAndProduct"
                    checked={preferences.overviewOfCampaign.brandAndProduct}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'brandAndProduct', !!checked)}
                  />
                  <Label htmlFor="brandAndProduct" className="text-sm">Brand and Product</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="selectedInventory"
                    checked={preferences.overviewOfCampaign.selectedInventory}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'selectedInventory', !!checked)}
                  />
                  <Label htmlFor="selectedInventory" className="text-sm">Selected Inventory</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="uniqueReach"
                    checked={preferences.overviewOfCampaign.uniqueReach}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'uniqueReach', !!checked)}
                  />
                  <Label htmlFor="uniqueReach" className="text-sm">Unique Reach</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="companyName"
                    checked={preferences.overviewOfCampaign.companyName}
                    onCheckedChange={(checked) => updatePreference('overviewOfCampaign', 'companyName', !!checked)}
                  />
                  <Label htmlFor="companyName" className="text-sm">COMPANY NAME</Label>
                </div>
              </div>
            </div>
          </div>

          {/* Cost Breakdown Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-sm">💰</span>
              </div>
              <h3 className="text-lg font-semibold text-blue-600">Cost Breakdown of OOH</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-4 pl-8">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="otherCosts"
                    checked={preferences.costBreakdownOOH.otherCosts}
                    onCheckedChange={(checked) => updatePreference('costBreakdownOOH', 'otherCosts', !!checked)}
                  />
                  <Label htmlFor="otherCosts" className="text-sm">Other Costs</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="platformFees"
                    checked={preferences.costBreakdownOOH.platformFees}
                    onCheckedChange={(checked) => updatePreference('costBreakdownOOH', 'platformFees', !!checked)}
                  />
                  <Label htmlFor="platformFees" className="text-sm">Platform Fees</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="contentManagementFees"
                    checked={preferences.costBreakdownOOH.contentManagementFees}
                    onCheckedChange={(checked) => updatePreference('costBreakdownOOH', 'contentManagementFees', !!checked)}
                  />
                  <Label htmlFor="contentManagementFees" className="text-sm">Content Management Fees</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="gst"
                    checked={preferences.costBreakdownOOH.gst}
                    onCheckedChange={(checked) => updatePreference('costBreakdownOOH', 'gst', !!checked)}
                  />
                  <Label htmlFor="gst" className="text-sm">GST</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="productionFees"
                    checked={preferences.costBreakdownOOH.productionFees}
                    onCheckedChange={(checked) => updatePreference('costBreakdownOOH', 'productionFees', !!checked)}
                  />
                  <Label htmlFor="productionFees" className="text-sm">Production Fees</Label>
                </div>
              </div>
            </div>
          </div>

          {/* Billboard Summary Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-sm">📋</span>
              </div>
              <h3 className="text-lg font-semibold text-blue-600">Billboard Summary</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-4 pl-8">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="preferredFormats"
                    checked={preferences.billboardSummary.preferredFormats}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'preferredFormats', !!checked)}
                  />
                  <Label htmlFor="preferredFormats" className="text-sm">Preferred Formats</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="illumination"
                    checked={preferences.billboardSummary.illumination}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'illumination', !!checked)}
                  />
                  <Label htmlFor="illumination" className="text-sm">Illumination</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="boardFacing"
                    checked={preferences.billboardSummary.boardFacing}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'boardFacing', !!checked)}
                  />
                  <Label htmlFor="boardFacing" className="text-sm">Board Facing</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="contentBrandExclusion"
                    checked={preferences.billboardSummary.contentBrandExclusion}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'contentBrandExclusion', !!checked)}
                  />
                  <Label htmlFor="contentBrandExclusion" className="text-sm">Content/Brand Exclusion</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="siteCode"
                    checked={preferences.billboardSummary.siteCode}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'siteCode', !!checked)}
                  />
                  <Label htmlFor="siteCode" className="text-sm">Site Code</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="customPois"
                    checked={preferences.billboardSummary.customPois}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'customPois', !!checked)}
                  />
                  <Label htmlFor="customPois" className="text-sm">Custom POIs</Label>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="performance"
                    checked={preferences.billboardSummary.performance}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'performance', !!checked)}
                  />
                  <Label htmlFor="performance" className="text-sm">Performance</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="category"
                    checked={preferences.billboardSummary.category}
                    onCheckedChange={(checked) => updatePreference('billboardSummary', 'category', !!checked)}
                  />
                  <Label htmlFor="category" className="text-sm">Category</Label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            Save Preferences
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}