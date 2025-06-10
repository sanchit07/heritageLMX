import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { MapPin, Upload, Clock, Settings, TrendingUp, Zap } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface AddInventoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventoryType: string;
}

interface FormData {
  // Step 1: Location
  name: string;
  referenceId: string;
  location: string;
  latitude: string;
  longitude: string;
  country: string;
  state: string;
  district: string;
  boardType: string;
  category: string;
  boardFacing: string;
  facing: string;
  active: string;
  address: string;
  available: string;
  access: string;
  dataStatus: string;
  
  // Step 2: Specifications
  noOfPanels: string;
  noOfScreens: string;
  playerSoftware: string;
  videoSupport: string;
  imageSupport: string;
  featureSupport: string;
  audioSupport: string;
  languageSupport: string;
  screenResolution: string;
  creativeResolution: string;
  exclusionCategory: string;
  leadTime: string;
  billboardSize: string;
  heightFromFloor: string;
  roadSideBillboard: boolean;
  contentApproval: boolean;
  sellAsNetwork: boolean;
  
  // Step 3: Media Upload
  imageUrl: string;
  
  // Step 4: Configurations
  screenStartTime: string;
  screenEndTime: string;
  spotDuration: string;
  spotsPerHour: string;
  noOfSpotsPerLoop: string;
  loopDuration: string;
  maximumSpotsPerDay: string;
  minimumSpotsPerDay: string;
  modeOfOperation: string;
  nearbyPoi: string;
  exposure: string;
  availableDays: string;
  timezone: string;
  
  // Step 5: Traditional Rate
  contentManagementFees: string;
  rateType: string;
  spotRate: string;
  monthlyRate: string;
  weeklyRate: string;
  dailyRate: string;
  
  // Step 6: Programmatic Rate
  dealTypes: string;
  duration: string;
  transactionType: string;
  impressionMultiplierType: string;
  ecpmRateLocal: string;
  ecpmRateUsd: string;
  cpsRateLocal: string;
  cpsRateUsd: string;
}

export function AddInventoryForm({ open, onOpenChange, inventoryType }: AddInventoryFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    referenceId: "",
    location: "",
    latitude: "",
    longitude: "",
    country: "Malaysia",
    state: "Kuala Lumpur",
    district: "Kuala Lumpur",
    boardType: "Standee",
    category: "Indoor",
    boardFacing: "None",
    facing: "Public",
    active: "Yes",
    address: "",
    available: "Yes",
    access: "Public",
    dataStatus: "New",
    noOfPanels: "1",
    noOfScreens: "3",
    playerSoftware: "CS Play",
    videoSupport: "Mp4",
    imageSupport: "JPG",
    featureSupport: "Video",
    audioSupport: "mp4",
    languageSupport: "English and Malay",
    screenResolution: "",
    creativeResolution: "",
    exclusionCategory: "",
    leadTime: "5",
    billboardSize: "",
    heightFromFloor: "0",
    roadSideBillboard: false,
    contentApproval: true,
    sellAsNetwork: false,
    imageUrl: "",
    screenStartTime: "10:00 AM",
    screenEndTime: "10:00 PM",
    spotDuration: "15",
    spotsPerHour: "20",
    noOfSpotsPerLoop: "12",
    loopDuration: "180",
    maximumSpotsPerDay: "240",
    minimumSpotsPerDay: "144",
    modeOfOperation: "Spot Based",
    nearbyPoi: "Anytime Fitness,Starbucks,Mobile,Watson,Datoo Japan,Nanako,Bunk Bank,Pizza",
    exposure: "1 Checked",
    availableDays: "All Available Days Selected",
    timezone: "Asia/Kuala_Lumpur",
    contentManagementFees: "0",
    rateType: "SPOT",
    spotRate: "MYR 0333333:",
    monthlyRate: "MYR 6000",
    weeklyRate: "MYR 1500",
    dailyRate: "MYR 200",
    dealTypes: "Programmatic Guaranteed",
    duration: "15 secs",
    transactionType: "Audience Based Auction",
    impressionMultiplierType: "Select Impression",
    ecpmRateLocal: "MYR 31",
    ecpmRateUsd: "USD 7.4999999",
    cpsRateLocal: "MYR",
    cpsRateUsd: "USD"
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createInventoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/billboards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create inventory");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Inventory created successfully"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/billboards"] });
      onOpenChange(false);
      setCurrentStep(1);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create inventory",
        variant: "destructive"
      });
    }
  });

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    // Transform form data to match API schema
    const inventoryData = {
      name: formData.name,
      referenceId: formData.referenceId,
      location: formData.location,
      inventoryType: inventoryType,
      size: formData.billboardSize,
      venueType: formData.category,
      resolution: formData.screenResolution,
      illumination: inventoryType.startsWith("Classic") ? "LED Backlit" : null,
      routeInfo: null,
      storeCategory: null,
      audioFormat: formData.audioSupport,
      furnitureType: null,
      format: inventoryType.startsWith("Digital") ? "LED" : "Static Poster",
      digitalPrice: null,
      staticPrice: null,
      weeklyPrice: formData.weeklyRate,
      monthly4Price: formData.monthlyRate,
      yearlyPrice: null,
      cpmRate: formData.ecpmRateLocal,
      mapCoordinates: `${formData.latitude}, ${formData.longitude}`,
      side: "A",
      imageUrl: formData.imageUrl || "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
      status: "available"
    };

    createInventoryMutation.mutate(inventoryData);
  };

  const steps = [
    { number: 1, title: "Location", icon: MapPin },
    { number: 2, title: "Specifications", icon: Settings },
    { number: 3, title: "Add Media", icon: Upload },
    { number: 4, title: "Configurations", icon: Clock },
    { number: 5, title: "Traditional Rate", icon: TrendingUp },
    { number: 6, title: "Programmatic Rate", icon: Zap }
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            {/* Location Form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Inventory Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="AEON Mall AU2 Setiawangsa"
                />
              </div>
              <div>
                <Label>Display Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="AEON Mall AU2 Setiawangsa"
                />
              </div>
            </div>

            {/* Map placeholder */}
            <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Map Location</p>
                <Button variant="outline" size="sm" className="mt-2">
                  Search Location
                </Button>
              </div>
            </div>

            {/* Location Details */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Latitude</Label>
                <Input
                  value={formData.latitude}
                  onChange={(e) => updateField("latitude", e.target.value)}
                  placeholder="3.177854"
                />
              </div>
              <div>
                <Label>Longitude</Label>
                <Input
                  value={formData.longitude}
                  onChange={(e) => updateField("longitude", e.target.value)}
                  placeholder="101.740732"
                />
              </div>
              <div>
                <Label>Country</Label>
                <Select value={formData.country} onValueChange={(value) => updateField("country", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Malaysia">Malaysia</SelectItem>
                    <SelectItem value="Singapore">Singapore</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>State</Label>
                <Select value={formData.state} onValueChange={(value) => updateField("state", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kuala Lumpur">Kuala Lumpur</SelectItem>
                    <SelectItem value="Selangor">Selangor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>District</Label>
                <Select value={formData.district} onValueChange={(value) => updateField("district", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kuala Lumpur">Kuala Lumpur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Additional Details */}
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Board Type</Label>
                  <Select value={formData.boardType} onValueChange={(value) => updateField("boardType", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Standee">Standee</SelectItem>
                      <SelectItem value="Billboard">Billboard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={formData.category} onValueChange={(value) => updateField("category", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Indoor">Indoor</SelectItem>
                      <SelectItem value="Outdoor">Outdoor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Board Facing</Label>
                  <Select value={formData.boardFacing} onValueChange={(value) => updateField("boardFacing", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="None">None</SelectItem>
                      <SelectItem value="North">North</SelectItem>
                      <SelectItem value="South">South</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Facing</Label>
                  <Select value={formData.facing} onValueChange={(value) => updateField("facing", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Public">Public</SelectItem>
                      <SelectItem value="Private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Active</Label>
                  <Select value={formData.active} onValueChange={(value) => updateField("active", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Available</Label>
                  <Select value={formData.available} onValueChange={(value) => updateField("available", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Address</Label>
                <Textarea
                  value={formData.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="No.6, Jalan Taman Setiawangsa 3, Jalan 37/56), AU2 Taman setiawangsa, Taman"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Access</Label>
                  <Select value={formData.access} onValueChange={(value) => updateField("access", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Public">Public</SelectItem>
                      <SelectItem value="Private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Data Status</Label>
                  <Select value={formData.dataStatus} onValueChange={(value) => updateField("dataStatus", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Updated">Updated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              {/* Left Column - Specifications */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Specifications</h3>
                
                <div>
                  <Label>No of Panels (Max: 6)</Label>
                  <Input
                    value={formData.noOfPanels}
                    onChange={(e) => updateField("noOfPanels", e.target.value)}
                  />
                </div>

                <div>
                  <Label>No of Screens</Label>
                  <Input
                    value={formData.noOfScreens}
                    onChange={(e) => updateField("noOfScreens", e.target.value)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Screen Resolution</Button>
                  <Button variant="outline" size="sm">Creative Resolution</Button>
                </div>

                <div>
                  <Label>Exclusion Category</Label>
                  <div className="flex items-center gap-2">
                    <Input placeholder="Select category" className="flex-1" />
                    <Button size="sm">+ ADD</Button>
                  </div>
                </div>

                <div>
                  <Label>Lead Time (in Days)</Label>
                  <Input
                    value={formData.leadTime}
                    onChange={(e) => updateField("leadTime", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Inventory Size</Label>
                  <Input
                    value={formData.billboardSize}
                    onChange={(e) => updateField("billboardSize", e.target.value)}
                    placeholder="e.g., 14x48"
                  />
                </div>

                <div>
                  <Label>Height from the floor (m)</Label>
                  <Input
                    value={formData.heightFromFloor}
                    onChange={(e) => updateField("heightFromFloor", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Road Side Inventory</Label>
                    <Switch
                      checked={formData.roadSideBillboard}
                      onCheckedChange={(checked) => updateField("roadSideBillboard", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Content Approval</Label>
                    <Switch
                      checked={formData.contentApproval}
                      onCheckedChange={(checked) => updateField("contentApproval", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Sell as Network</Label>
                    <Switch
                      checked={formData.sellAsNetwork}
                      onCheckedChange={(checked) => updateField("sellAsNetwork", checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column - Player Specifications */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Player Specifications</h3>
                
                <div>
                  <Label>Player Software</Label>
                  <Select value={formData.playerSoftware} onValueChange={(value) => updateField("playerSoftware", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CS Play">CS Play</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Video Support</Label>
                  <Select value={formData.videoSupport} onValueChange={(value) => updateField("videoSupport", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mp4">Mp4</SelectItem>
                      <SelectItem value="AVI">AVI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Image Support</Label>
                  <Select value={formData.imageSupport} onValueChange={(value) => updateField("imageSupport", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="JPG">JPG</SelectItem>
                      <SelectItem value="PNG">PNG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Feature Support</Label>
                  <Select value={formData.featureSupport} onValueChange={(value) => updateField("featureSupport", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Video">Video</SelectItem>
                      <SelectItem value="Image">Image</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Audio Support</Label>
                  <Select value={formData.audioSupport} onValueChange={(value) => updateField("audioSupport", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mp4">mp4</SelectItem>
                      <SelectItem value="mp3">mp3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Language Support</Label>
                  <Input
                    value={formData.languageSupport}
                    onChange={(e) => updateField("languageSupport", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <Button variant="outline">Road Details</Button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                *Recommended Picture Resolution 1080 px X 1080 px*
              </p>
              <Button className="mb-6">Upload Asset</Button>
              
              {/* Image Display Area */}
              <div className="bg-gray-100 rounded-lg p-8 mb-4">
                <div className="w-full h-64 bg-white rounded-lg flex items-center justify-center">
                  <Upload className="w-12 h-12 text-gray-400" />
                </div>
              </div>

              {/* Image Thumbnails */}
              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-12 h-12 bg-gray-200 rounded"></div>
                ))}
              </div>

              <div className="flex justify-center gap-2">
                <Button variant="outline">Assign as</Button>
                <Button variant="outline">Delete</Button>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              {/* Left Column - Spot Configuration */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Spot Configuration</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Screen Start Time</Label>
                    <Input
                      value={formData.screenStartTime}
                      onChange={(e) => updateField("screenStartTime", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Screen End Time</Label>
                    <Input
                      value={formData.screenEndTime}
                      onChange={(e) => updateField("screenEndTime", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Spot Duration (seconds)</Label>
                    <Input
                      value={formData.spotDuration}
                      onChange={(e) => updateField("spotDuration", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Spots per hour</Label>
                    <Input
                      value={formData.spotsPerHour}
                      onChange={(e) => updateField("spotsPerHour", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>No. of Spots per Loop</Label>
                    <Input
                      value={formData.noOfSpotsPerLoop}
                      onChange={(e) => updateField("noOfSpotsPerLoop", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Loop Duration (seconds)</Label>
                    <Input
                      value={formData.loopDuration}
                      onChange={(e) => updateField("loopDuration", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Maximum spots per day</Label>
                    <Input
                      value={formData.maximumSpotsPerDay}
                      onChange={(e) => updateField("maximumSpotsPerDay", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Minimum spots per day</Label>
                    <Input
                      value={formData.minimumSpotsPerDay}
                      onChange={(e) => updateField("minimumSpotsPerDay", e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label>Mode of Operation</Label>
                  <Select value={formData.modeOfOperation} onValueChange={(value) => updateField("modeOfOperation", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Spot Based">Spot Based</SelectItem>
                      <SelectItem value="Time Based">Time Based</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Right Column - Other Configuration */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Other Configuration</h3>
                
                <div>
                  <Label>Nearby POI</Label>
                  <Textarea
                    value={formData.nearbyPoi}
                    onChange={(e) => updateField("nearbyPoi", e.target.value)}
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Exposure</Label>
                  <Input
                    value={formData.exposure}
                    onChange={(e) => updateField("exposure", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Available Days</Label>
                  <Input
                    value={formData.availableDays}
                    onChange={(e) => updateField("availableDays", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Timezone</Label>
                  <Select value={formData.timezone} onValueChange={(value) => updateField("timezone", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Kuala_Lumpur">Asia/Kuala_Lumpur</SelectItem>
                      <SelectItem value="Asia/Singapore">Asia/Singapore</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">AEON Mall AU2 Setiawangsa</h3>
              <div className="text-sm text-gray-500">
                Last Modified By: <span className="font-medium">System</span> | 
                Last Modified Date: <span className="font-medium">09-Jun-2025</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <Label>Duration (sec)</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="15 secs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 secs</SelectItem>
                    <SelectItem value="30">30 secs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Content Management Fees(?)</Label>
                <Input
                  value={formData.contentManagementFees}
                  onChange={(e) => updateField("contentManagementFees", e.target.value)}
                />
              </div>
            </div>

            {/* Rate Table */}
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 border-b">Rate Type</th>
                    <th className="text-left p-3 border-b">Rate</th>
                    <th className="text-left p-3 border-b">Consecutive Rule</th>
                    <th className="text-left p-3 border-b">Discount</th>
                    <th className="text-left p-3 border-b">Consecutive Rule 2</th>
                    <th className="text-left p-3 border-b">Discount</th>
                    <th className="text-left p-3 border-b">Consecutive Rule 3</th>
                    <th className="text-left p-3 border-b">Discount</th>
                    <th className="text-left p-3 border-b">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3">SPOT</td>
                    <td className="p-3">
                      <Input
                        value={formData.spotRate}
                        onChange={(e) => updateField("spotRate", e.target.value)}
                        className="w-32"
                      />
                    </td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">
                      <Button size="sm" variant="outline">UPDATE</Button>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">Monthly</td>
                    <td className="p-3">
                      <Input
                        value={formData.monthlyRate}
                        onChange={(e) => updateField("monthlyRate", e.target.value)}
                        className="w-32"
                      />
                    </td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">
                      <Button size="sm" variant="outline">UPDATE</Button>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">Weekly</td>
                    <td className="p-3">
                      <Input
                        value={formData.weeklyRate}
                        onChange={(e) => updateField("weeklyRate", e.target.value)}
                        className="w-32"
                      />
                    </td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">
                      <Button size="sm" variant="outline">UPDATE</Button>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3">Daily</td>
                    <td className="p-3">
                      <Input
                        value={formData.dailyRate}
                        onChange={(e) => updateField("dailyRate", e.target.value)}
                        className="w-32"
                      />
                    </td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">-</td>
                    <td className="p-3">
                      <Button size="sm" variant="outline">UPDATE</Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Hourly Impression Section */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-sm text-gray-600">Impression</div>
                  <div className="text-lg font-semibold">400</div>
                  <div className="text-sm">10:00</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Impression</div>
                  <div className="text-lg font-semibold">440</div>
                  <div className="text-sm">11:00</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600">Impression</div>
                  <div className="text-lg font-semibold">500</div>
                  <div className="text-sm">12:00</div>
                </div>
              </div>
            </div>

            {/* Customized Rate Card Settings */}
            <div className="border-t pt-6">
              <h4 className="font-semibold mb-4">Customized Rate Card Settings</h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Choose DSP</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Please choose DSP" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dsp1">DSP 1</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Add a Buyer</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Please Choose Buyer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buyer1">Buyer 1</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Expiry Date</Label>
                  <Input type="date" placeholder="dd/mm/yyyy" />
                </div>
              </div>
              <div className="mt-4">
                <Button>Add Buyer</Button>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">AEON Mall AU2 Setiawangsa</h3>
              <div className="text-sm text-gray-500">
                Last Modified By: <span className="font-medium">System</span> | 
                Last Modified Date: <span className="font-medium">09-Jun-2025</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div>
                <Label>Deal Types</Label>
                <Select value={formData.dealTypes} onValueChange={(value) => updateField("dealTypes", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Programmatic Guaranteed">Programmatic Guaranteed</SelectItem>
                    <SelectItem value="Real Time Bidding">Real Time Bidding</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Duration</Label>
                <Select value={formData.duration} onValueChange={(value) => updateField("duration", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15 secs">15 secs</SelectItem>
                    <SelectItem value="30 secs">30 secs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Offline Creative Path</Label>
                <Button variant="outline" size="sm">Download Content</Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <Label>Transaction Type</Label>
                <Select value={formData.transactionType} onValueChange={(value) => updateField("transactionType", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Audience Based Auction">Audience Based Auction</SelectItem>
                    <SelectItem value="Fixed Price">Fixed Price</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Impression Multiplier Type</Label>
                <Select value={formData.impressionMultiplierType} onValueChange={(value) => updateField("impressionMultiplierType", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Select Impression">Select Impression</SelectItem>
                    <SelectItem value="Custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Programmatic Rate Table */}
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 border-b">Deal Types</th>
                    <th className="text-left p-3 border-b">eCPM Rate (Local)</th>
                    <th className="text-left p-3 border-b">eCPM Rate (USD)</th>
                    <th className="text-left p-3 border-b">CPS Rate (Local)</th>
                    <th className="text-left p-3 border-b">CPS Rate (USD)</th>
                    <th className="text-left p-3 border-b">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3">Programmatic Guaranteed</td>
                    <td className="p-3">
                      <Input
                        value={formData.ecpmRateLocal}
                        onChange={(e) => updateField("ecpmRateLocal", e.target.value)}
                        className="w-24"
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        value={formData.ecpmRateUsd}
                        onChange={(e) => updateField("ecpmRateUsd", e.target.value)}
                        className="w-32"
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        value={formData.cpsRateLocal}
                        onChange={(e) => updateField("cpsRateLocal", e.target.value)}
                        className="w-24"
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        value={formData.cpsRateUsd}
                        onChange={(e) => updateField("cpsRateUsd", e.target.value)}
                        className="w-24"
                      />
                    </td>
                    <td className="p-3">
                      <Button size="sm" variant="outline">UPDATE</Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>EDIT INVENTORY</span>
              <span className="text-blue-600 text-sm">{inventoryType.toUpperCase()}</span>
            </div>
            <div className="text-sm font-normal">
              Inventory Name: <span className="font-medium">{formData.name || "AEON Mall AU2 Setiawangsa"}</span>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8 px-4">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= step.number ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {currentStep > step.number ? '✓' : step.number}
              </div>
              <div className="ml-2 text-sm">
                <div className={currentStep >= step.number ? 'text-blue-600 font-medium' : 'text-gray-600'}>
                  {step.title}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`mx-4 h-px w-12 ${
                  currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="px-4">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pt-6 border-t">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            Previous
          </Button>
          
          {currentStep < 6 ? (
            <Button onClick={handleNext}>
              Update & Proceed
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit}
              disabled={createInventoryMutation.isPending}
            >
              {createInventoryMutation.isPending ? "Creating..." : "Update & Proceed"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}