import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface FilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilters: (filters: FilterData) => void;
}

interface FilterData {
  venueType: string[];
  audienceType: string[];
  gender: string[];
  availability: string[];
  location: {
    commonwealth: string[];
    states: string[];
  };
  mediaFormat: string[];
  siteTypeBased: {
    streetTag: string[];
    siteType: string[];
    fmtType: string[];
    adTag: string[];
    screenTag: string[];
  };
  billboardFormat: {
    classic: string[];
    digitalFormat: string[];
    digitalTargetFormats: string[];
  };
  billboardType: string[];
  venueTypeSelection: string[];
}

export function FilterDialog({ open, onOpenChange, onApplyFilters }: FilterDialogProps) {
  const [filters, setFilters] = useState<FilterData>({
    venueType: [],
    audienceType: [],
    gender: [],
    availability: [],
    location: {
      commonwealth: [],
      states: []
    },
    mediaFormat: [],
    siteTypeBased: {
      streetTag: [],
      siteType: [],
      fmtType: [],
      adTag: [],
      screenTag: []
    },
    billboardFormat: {
      classic: [],
      digitalFormat: [],
      digitalTargetFormats: []
    },
    billboardType: [],
    venueTypeSelection: []
  });

  const updateFilter = (category: string, subcategory: string | null, value: string, checked: boolean) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      
      if (subcategory) {
        const categoryData = newFilters[category as keyof FilterData] as any;
        if (checked) {
          categoryData[subcategory] = [...(categoryData[subcategory] || []), value];
        } else {
          categoryData[subcategory] = (categoryData[subcategory] || []).filter((item: string) => item !== value);
        }
      } else {
        const categoryArray = newFilters[category as keyof FilterData] as string[];
        if (checked) {
          (newFilters as any)[category] = [...categoryArray, value];
        } else {
          (newFilters as any)[category] = categoryArray.filter(item => item !== value);
        }
      }
      
      return newFilters;
    });
  };

  const handleApply = () => {
    onApplyFilters(filters);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Filter Sites</DialogTitle>
          <div className="text-sm text-gray-500">Advanced</div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-8 p-6">
          {/* Most used filters */}
          <div>
            <h3 className="font-semibold mb-4">Most used filters</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Venue Type</Label>
                <div className="space-y-2 mt-2">
                  {['Mall', 'Office', 'Roadside', 'Residential', 'Transport Hub'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`venue-${item}`}
                        onCheckedChange={(checked) => updateFilter('venueType', null, item, !!checked)}
                      />
                      <Label htmlFor={`venue-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Audience Type</Label>
                <div className="space-y-2 mt-2">
                  {['Adult male', 'Adult female', 'Youth male', 'Youth female'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`audience-${item}`}
                        onCheckedChange={(checked) => updateFilter('audienceType', null, item, !!checked)}
                      />
                      <Label htmlFor={`audience-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Gender</Label>
                <div className="space-y-2 mt-2">
                  {['Male', 'Female'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`gender-${item}`}
                        onCheckedChange={(checked) => updateFilter('gender', null, item, !!checked)}
                      />
                      <Label htmlFor={`gender-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Availability</Label>
                <div className="space-y-2 mt-2">
                  {['Available', 'Sold Out', 'Blocked'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`availability-${item}`}
                        onCheckedChange={(checked) => updateFilter('availability', null, item, !!checked)}
                      />
                      <Label htmlFor={`availability-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Location-Based Filters */}
          <div>
            <h3 className="font-semibold mb-4">Location-Based Filters</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Commonwealth</Label>
                <div className="space-y-2 mt-2">
                  {['Malaysia', 'Singapore'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`commonwealth-${item}`}
                        onCheckedChange={(checked) => updateFilter('location', 'commonwealth', item, !!checked)}
                      />
                      <Label htmlFor={`commonwealth-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">States</Label>
                <div className="space-y-2 mt-2">
                  {['Kuala Lumpur', 'Selangor', 'Johor', 'Penang', 'Sabah', 'Sarawak'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`states-${item}`}
                        onCheckedChange={(checked) => updateFilter('location', 'states', item, !!checked)}
                      />
                      <Label htmlFor={`states-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Media Format</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="static">Static</SelectItem>
                    <SelectItem value="digital">Digital</SelectItem>
                    <SelectItem value="led">LED</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Site Type Based Filters */}
          <div>
            <h3 className="font-semibold mb-4">Site Type Based Filters</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Street Tag</Label>
                <div className="space-y-1 mt-2">
                  {['Tag 1', 'Tag 2', 'Tag 3', 'Tag 4', 'Tag 5'].map((item, index) => (
                    <div key={item} className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-red-500' : 
                        index === 1 ? 'bg-green-500' : 
                        index === 2 ? 'bg-blue-500' : 
                        index === 3 ? 'bg-yellow-500' : 'bg-purple-500'
                      }`}></div>
                      <Checkbox
                        id={`street-${item}`}
                        onCheckedChange={(checked) => updateFilter('siteTypeBased', 'streetTag', item, !!checked)}
                      />
                      <Label htmlFor={`street-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Site Type</Label>
                <div className="space-y-2 mt-2">
                  {['Billboard', 'Transit', 'Mall', 'Digital', 'Street Furniture'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`site-type-${item}`}
                        onCheckedChange={(checked) => updateFilter('siteTypeBased', 'siteType', item, !!checked)}
                      />
                      <Label htmlFor={`site-type-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Format Type</Label>
                <div className="space-y-2 mt-2">
                  {['Landscape', 'Portrait', 'Square'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`fmt-${item}`}
                        onCheckedChange={(checked) => updateFilter('siteTypeBased', 'fmtType', item, !!checked)}
                      />
                      <Label htmlFor={`fmt-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Ad Tag</Label>
                <div className="space-y-2 mt-2">
                  {['Premium', 'Standard', 'Economy'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`ad-tag-${item}`}
                        onCheckedChange={(checked) => updateFilter('siteTypeBased', 'adTag', item, !!checked)}
                      />
                      <Label htmlFor={`ad-tag-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Screen Tag (Digital)</Label>
                <div className="space-y-2 mt-2">
                  {['LED', 'LCD', 'OLED'].map((item) => (
                    <div key={item} className="flex items-center space-x-2">
                      <Checkbox
                        id={`screen-${item}`}
                        onCheckedChange={(checked) => updateFilter('siteTypeBased', 'screenTag', item, !!checked)}
                      />
                      <Label htmlFor={`screen-${item}`} className="text-sm">{item}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Billboard Format Filters */}
        <div className="p-6">
          <h3 className="font-semibold mb-4">Billboard Format-based Filters</h3>
          <div className="grid grid-cols-3 gap-8">
            <div>
              <Label className="text-sm font-medium">Classic Format</Label>
              <div className="space-y-2 mt-2">
                {['Poster', 'Banner', 'Billboard'].map((item) => (
                  <div key={item} className="flex items-center space-x-2">
                    <Checkbox
                      id={`classic-${item}`}
                      onCheckedChange={(checked) => updateFilter('billboardFormat', 'classic', item, !!checked)}
                    />
                    <Label htmlFor={`classic-${item}`} className="text-sm">{item}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Digital Format</Label>
              <div className="space-y-2 mt-2">
                {['LED Screen', 'LCD Display', 'Projection'].map((item) => (
                  <div key={item} className="flex items-center space-x-2">
                    <Checkbox
                      id={`digital-${item}`}
                      onCheckedChange={(checked) => updateFilter('billboardFormat', 'digitalFormat', item, !!checked)}
                    />
                    <Label htmlFor={`digital-${item}`} className="text-sm">{item}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Digital Target Formats</Label>
              <div className="space-y-2 mt-2">
                {['16:9', '4:3', '1:1', '9:16'].map((item) => (
                  <div key={item} className="flex items-center space-x-2">
                    <Checkbox
                      id={`target-${item}`}
                      onCheckedChange={(checked) => updateFilter('billboardFormat', 'digitalTargetFormats', item, !!checked)}
                    />
                    <Label htmlFor={`target-${item}`} className="text-sm">{item}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Venue Type */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <Label className="text-sm font-medium">Billboard Type Orientation</Label>
              <div className="space-y-2 mt-2">
                {['Landscape', 'Portrait', 'Square'].map((item) => (
                  <div key={item} className="flex items-center space-x-2">
                    <Checkbox
                      id={`orientation-${item}`}
                      onCheckedChange={(checked) => updateFilter('billboardType', null, item, !!checked)}
                    />
                    <Label htmlFor={`orientation-${item}`} className="text-sm">{item}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Venue Type</Label>
              <div className="space-y-2 mt-2">
                {['Mall', 'Office Building', 'Transportation', 'Retail', 'Residential', 'Entertainment', 'Hospital', 'Educational'].map((item) => (
                  <div key={item} className="flex items-center space-x-2">
                    <Checkbox
                      id={`venue-type-${item}`}
                      onCheckedChange={(checked) => updateFilter('venueTypeSelection', null, item, !!checked)}
                    />
                    <Label htmlFor={`venue-type-${item}`} className="text-sm">{item}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Added Filters</span>
              <Badge variant="secondary">0</Badge>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-end gap-3 p-6 border-t">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleApply}>
            Apply
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}