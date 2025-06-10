import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, MapPin, Settings, Upload, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Billboard } from "@shared/schema";

export default function EditInventoryPage() {
  const [location, setLocation] = useLocation();
  const [match, params] = useRoute("/edit-inventory/:id");
  const inventoryId = params?.id ? parseInt(params.id) : 0;
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Location Step
    name: "",
    displayName: "",
    latitude: "",
    longitude: "",
    country: "",
    state: "",
    district: "",
    mediaOperator: "",
    category: "",
    environment: "",
    venueType: "",
    boardFacing: "",
    facing: "",
    address: "",
    available: "",
    access: "",
    dataStatus: "",
    
    // Specifications Step
    noOfFaces: "",
    siteCode: "",
    width: "",
    height: "",
    size: "",
    position: "",
    exclusionCategory: "",
    boardType: "",
    languageSupport: "",
    illumination: false,
    contentApproval: false,
    sellAsNetwork: false,
    viewingDistance: "",
    roadSide: false,
    nearbyPoi: "",
    exposure: "",
    leadTime: "",
    
    // Add Media Step
    imageUrl: "",
    
    // Traditional Rate Step
    productionCost: "",
    installationCost: "",
    monthlyRate: "",
    weeklyRate: "",
    dailyRate: "",
    consecutiveRule: "",
    consecutiveRule2: "",
    consecutiveRule3: "",
    monthlyDiscount: "",
    weeklyDiscount: "",
    dailyDiscount: "",
    chooseDsp: "",
    addBuyer: "",
    expiryDate: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing inventory data
  const { data: inventory, isLoading } = useQuery({
    queryKey: ["/api/billboards", inventoryId],
    enabled: inventoryId > 0
  });

  // Pre-fill form data when inventory is loaded
  useEffect(() => {
    if (inventory) {
      setFormData({
        name: inventory?.name || "",
        displayName: inventory?.displayName || "",
        latitude: (inventory as any).latitude?.toString() || "",
        longitude: (inventory as any).longitude?.toString() || "",
        country: (inventory as any).country || "",
        state: (inventory as any).state || "",
        district: (inventory as any).district || "",
        mediaOperator: (inventory as any).mediaOperator || "",
        category: (inventory as any).category || "",
        environment: (inventory as any).environment || "",
        venueType: (inventory as any).venueType || "",
        boardFacing: (inventory as any).boardFacing || "",
        facing: (inventory as any).facing || "",
        address: (inventory as any).address || "",
        available: (inventory as any).available || "",
        access: (inventory as any).access || "",
        dataStatus: (inventory as any).dataStatus || "",
        noOfFaces: (inventory as any).noOfFaces?.toString() || "",
        siteCode: (inventory as any).siteCode || "",
        width: (inventory as any).width?.toString() || "",
        height: (inventory as any).height?.toString() || "",
        size: (inventory as any).size || "",
        position: (inventory as any).position || "",
        exclusionCategory: (inventory as any).exclusionCategory || "",
        boardType: (inventory as any).boardType || "",
        languageSupport: (inventory as any).languageSupport || "",
        illumination: (inventory as any).illumination || false,
        contentApproval: (inventory as any).contentApproval || false,
        sellAsNetwork: (inventory as any).sellAsNetwork || false,
        viewingDistance: (inventory as any).viewingDistance?.toString() || "",
        roadSide: (inventory as any).roadSide || false,
        nearbyPoi: (inventory as any).nearbyPoi || "",
        exposure: (inventory as any).exposure || "",
        leadTime: (inventory as any).leadTime?.toString() || "",
        imageUrl: (inventory as any).imageUrl || "",
        productionCost: (inventory as any).productionCost?.toString() || "",
        installationCost: (inventory as any).installationCost?.toString() || "",
        monthlyRate: (inventory as any).monthlyRate || "",
        weeklyRate: (inventory as any).weeklyRate || "",
        dailyRate: (inventory as any).dailyRate || "",
        consecutiveRule: "",
        consecutiveRule2: "",
        consecutiveRule3: "",
        monthlyDiscount: "",
        weeklyDiscount: "",
        dailyDiscount: "",
        chooseDsp: "",
        addBuyer: "",
        expiryDate: ""
      });
    }
  }, [inventory]);

  const updateInventoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/billboards/${inventoryId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to update inventory");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Inventory updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/billboards"] });
      setLocation("/registry");
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to update inventory. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    const submitData = {
      name: formData.name,
      displayName: formData.displayName,
      referenceId: `INV-${Date.now()}`,
      latitude: parseFloat(formData.latitude) || 0,
      longitude: parseFloat(formData.longitude) || 0,
      country: formData.country,
      state: formData.state,
      district: formData.district,
      mediaOperator: formData.mediaOperator,
      category: formData.category,
      environment: formData.environment,
      venueType: formData.venueType,
      boardFacing: formData.boardFacing,
      facing: formData.facing,
      address: formData.address,
      available: formData.available,
      access: formData.access,
      dataStatus: formData.dataStatus,
      noOfFaces: parseInt(formData.noOfFaces) || 1,
      siteCode: formData.siteCode,
      width: parseFloat(formData.width) || 0,
      height: parseFloat(formData.height) || 0,
      size: formData.size,
      position: formData.position,
      exclusionCategory: formData.exclusionCategory,
      boardType: formData.boardType,
      languageSupport: formData.languageSupport,
      illumination: formData.illumination,
      contentApproval: formData.contentApproval,
      sellAsNetwork: formData.sellAsNetwork,
      viewingDistance: parseFloat(formData.viewingDistance) || 0,
      roadSide: formData.roadSide,
      nearbyPoi: formData.nearbyPoi,
      exposure: formData.exposure,
      leadTime: parseInt(formData.leadTime) || 0,
      imageUrl: formData.imageUrl,
      productionCost: parseFloat(formData.productionCost) || 0,
      installationCost: parseFloat(formData.installationCost) || 0,
      monthlyRate: formData.monthlyRate,
      weeklyRate: formData.weeklyRate,
      dailyRate: formData.dailyRate
    };

    updateInventoryMutation.mutate(submitData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const steps = [
    { number: 1, title: "Location", icon: MapPin },
    { number: 2, title: "Specifications", icon: Settings },
    { number: 3, title: "Add Media", icon: Upload },
    { number: 4, title: "Traditional Rate", icon: TrendingUp }
  ];

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div>Loading inventory data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/registry")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Registry
            </Button>
            <div className="text-sm text-gray-500">Edit Inventory</div>
          </div>
          
          <div className="mt-4">
            <h1 className="text-2xl font-bold text-gray-900">EDIT INVENTORY</h1>
            <div className="text-sm text-gray-500 mt-1">CLASSIC</div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-center gap-8">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === step.number 
                    ? "bg-blue-600 text-white" 
                    : currentStep > step.number 
                    ? "bg-green-600 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}>
                  {step.number}
                </div>
                <span className={`text-sm ${
                  currentStep === step.number ? "text-blue-600 font-medium" : "text-gray-600"
                }`}>
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div className="w-12 h-px bg-gray-300 ml-4" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            {/* Inventory Name Display */}
            <div className="bg-white rounded-lg p-6 mb-6 border border-gray-200">
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">Inventory Name</div>
                <div className="text-xl font-semibold text-blue-600">{formData.name}</div>
              </div>
            </div>

            {/* Step Content */}
            {currentStep === 1 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left side - Map placeholder */}
                  <div className="space-y-4">
                    <div className="h-80 bg-green-100 rounded-lg flex items-center justify-center relative">
                      <div className="text-gray-600">Map View</div>
                      <div className="absolute top-4 left-4">
                        <Input 
                          placeholder="SEARCH LOCATIONS"
                          className="w-64"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label>Latitude</Label>
                        <Input 
                          value={formData.latitude}
                          onChange={(e) => updateFormData("latitude", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Longitude</Label>
                        <Input 
                          value={formData.longitude}
                          onChange={(e) => updateFormData("longitude", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Country</Label>
                        <Select value={formData.country} onValueChange={(value) => updateFormData("country", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Malaysia">Malaysia</SelectItem>
                            <SelectItem value="Singapore">Singapore</SelectItem>
                            <SelectItem value="Thailand">Thailand</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>State</Label>
                        <Select value={formData.state} onValueChange={(value) => updateFormData("state", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Kuala Lumpur">Kuala Lumpur</SelectItem>
                            <SelectItem value="Selangor">Selangor</SelectItem>
                            <SelectItem value="Penang">Penang</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>District</Label>
                        <Select value={formData.district} onValueChange={(value) => updateFormData("district", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Kuala Lumpur">Kuala Lumpur</SelectItem>
                            <SelectItem value="Petaling Jaya">Petaling Jaya</SelectItem>
                            <SelectItem value="Shah Alam">Shah Alam</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Right side - Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Details</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Name</Label>
                        <Input 
                          value={formData.name}
                          onChange={(e) => updateFormData("name", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Display Name</Label>
                        <Input 
                          value={formData.displayName}
                          onChange={(e) => updateFormData("displayName", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Media Operator</Label>
                        <Input 
                          value={formData.mediaOperator}
                          onChange={(e) => updateFormData("mediaOperator", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Category (?)</Label>
                        <Select value={formData.category} onValueChange={(value) => updateFormData("category", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Outdoor">Outdoor</SelectItem>
                            <SelectItem value="Indoor">Indoor</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Environment (?)</Label>
                        <Select value={formData.environment} onValueChange={(value) => updateFormData("environment", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Urban">Urban</SelectItem>
                            <SelectItem value="Suburban">Suburban</SelectItem>
                            <SelectItem value="Rural">Rural</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Venue Type (?)</Label>
                        <Select value={formData.venueType} onValueChange={(value) => updateFormData("venueType", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Outdoor Billboard">Outdoor Billboard</SelectItem>
                            <SelectItem value="Shopping Mall">Shopping Mall</SelectItem>
                            <SelectItem value="Transit">Transit</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Board Facing (?)</Label>
                        <Select value={formData.boardFacing} onValueChange={(value) => updateFormData("boardFacing", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="East">East</SelectItem>
                            <SelectItem value="West">West</SelectItem>
                            <SelectItem value="North">North</SelectItem>
                            <SelectItem value="South">South</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Facing (?)</Label>
                        <Select value={formData.facing} onValueChange={(value) => updateFormData("facing", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Public">Public</SelectItem>
                            <SelectItem value="Private">Private</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Available</Label>
                        <Select value={formData.available} onValueChange={(value) => updateFormData("available", value)}>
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
                        <Label>Access (?)</Label>
                        <Select value={formData.access} onValueChange={(value) => updateFormData("access", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Private">Private</SelectItem>
                            <SelectItem value="Public">Public</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>Address</Label>
                      <Input 
                        value={formData.address}
                        onChange={(e) => updateFormData("address", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>Data Status</Label>
                      <Select value={formData.dataStatus} onValueChange={(value) => updateFormData("dataStatus", value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Alpha">Alpha</SelectItem>
                          <SelectItem value="Beta">Beta</SelectItem>
                          <SelectItem value="Complete">Complete</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-6">Specifications</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>No of Faces (?)</Label>
                        <Input 
                          type="number"
                          value={formData.noOfFaces}
                          onChange={(e) => updateFormData("noOfFaces", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Site Code (?)</Label>
                        <Input 
                          value={formData.siteCode}
                          onChange={(e) => updateFormData("siteCode", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label>Width (ft)</Label>
                        <Input 
                          type="number"
                          value={formData.width}
                          onChange={(e) => updateFormData("width", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Height (ft)</Label>
                        <Input 
                          type="number"
                          value={formData.height}
                          onChange={(e) => updateFormData("height", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Size (ft)</Label>
                        <Input 
                          value={formData.size}
                          onChange={(e) => updateFormData("size", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Position (?)</Label>
                        <Select value={formData.position} onValueChange={(value) => updateFormData("position", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Head-on">Head-on</SelectItem>
                            <SelectItem value="Side">Side</SelectItem>
                            <SelectItem value="Elevated">Elevated</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Board Type (?)</Label>
                        <Select value={formData.boardType} onValueChange={(value) => updateFormData("boardType", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="16 Sheet">16 Sheet</SelectItem>
                            <SelectItem value="48 Sheet">48 Sheet</SelectItem>
                            <SelectItem value="96 Sheet">96 Sheet</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>Exclusion Category (?)</Label>
                      <Button variant="outline" size="sm" className="ml-2">+ ADD</Button>
                      <Select value={formData.exclusionCategory} onValueChange={(value) => updateFormData("exclusionCategory", value)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="None">None</SelectItem>
                          <SelectItem value="Adult Content">Adult Content</SelectItem>
                          <SelectItem value="Political">Political</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Language Support</Label>
                      <Select value={formData.languageSupport} onValueChange={(value) => updateFormData("languageSupport", value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="English and Malay">English and Malay</SelectItem>
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="Malay">Malay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={formData.illumination}
                          onCheckedChange={(checked) => updateFormData("illumination", checked)}
                        />
                        <Label>Illumination (?)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={formData.contentApproval}
                          onCheckedChange={(checked) => updateFormData("contentApproval", checked)}
                        />
                        <Label>Content Approval (?)</Label>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={formData.sellAsNetwork}
                        onCheckedChange={(checked) => updateFormData("sellAsNetwork", checked)}
                      />
                      <Label>Sell as Network (?)</Label>
                    </div>

                    <div>
                      <Label>Viewing Distance (in metres)</Label>
                      <Input 
                        type="number"
                        value={formData.viewingDistance}
                        onChange={(e) => updateFormData("viewingDistance", e.target.value)}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={formData.roadSide}
                        onCheckedChange={(checked) => updateFormData("roadSide", checked)}
                      />
                      <Label>Road Side Billboard (?)</Label>
                    </div>

                    <div>
                      <Button variant="outline" className="w-full">
                        Road Details
                      </Button>
                    </div>

                    <div>
                      <Label>Nearby POI (?)</Label>
                      <Textarea 
                        placeholder="Please add any link (commercial, malls, landmarks, bus/parking..."
                        value={formData.nearbyPoi}
                        onChange={(e) => updateFormData("nearbyPoi", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>Exposure (?)</Label>
                      <Select value={formData.exposure} onValueChange={(value) => updateFormData("exposure", value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Max">Max</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Lead Time (in Days) (?)</Label>
                      <Input 
                        type="number"
                        value={formData.leadTime}
                        onChange={(e) => updateFormData("leadTime", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <div className="text-center py-20">
                  <div className="text-gray-500 mb-4">*Recommended Picture Resolution: 1920 px X 1080 px*</div>
                  <Button variant="default" className="mb-8">
                    Upload Asset
                  </Button>
                  <div className="text-gray-400">No asset found!</div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-lg font-semibold">Inventory Name: {formData.name}</div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>Last Modified By: Outsignage</div>
                    <div>Last Modified Date: 10-Jun-2025</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label>Production Cost($)</Label>
                    <Input 
                      type="number"
                      value={formData.productionCost}
                      onChange={(e) => updateFormData("productionCost", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Installation Cost($)</Label>
                    <Input 
                      type="number"
                      value={formData.installationCost}
                      onChange={(e) => updateFormData("installationCost", e.target.value)}
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="border border-gray-200 p-3 text-left">Rate Type</th>
                        <th className="border border-gray-200 p-3 text-left">Rate</th>
                        <th className="border border-gray-200 p-3 text-left">Consecutive Rule</th>
                        <th className="border border-gray-200 p-3 text-left">Discount</th>
                        <th className="border border-gray-200 p-3 text-left">Consecutive Rule 2</th>
                        <th className="border border-gray-200 p-3 text-left">Discount</th>
                        <th className="border border-gray-200 p-3 text-left">Consecutive Rule 3</th>
                        <th className="border border-gray-200 p-3 text-left">Discount</th>
                        <th className="border border-gray-200 p-3 text-left">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-200 p-3">Monthly</td>
                        <td className="border border-gray-200 p-3">
                          <Input 
                            value={formData.monthlyRate}
                            onChange={(e) => updateFormData("monthlyRate", e.target.value)}
                            className="w-20"
                          />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Input 
                            value={formData.consecutiveRule}
                            onChange={(e) => updateFormData("consecutiveRule", e.target.value)}
                            className="w-16"
                          />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Input 
                            value={formData.monthlyDiscount}
                            onChange={(e) => updateFormData("monthlyDiscount", e.target.value)}
                            className="w-16"
                          />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Input 
                            value={formData.consecutiveRule2}
                            onChange={(e) => updateFormData("consecutiveRule2", e.target.value)}
                            className="w-16"
                          />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Input className="w-16" />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Input 
                            value={formData.consecutiveRule3}
                            onChange={(e) => updateFormData("consecutiveRule3", e.target.value)}
                            className="w-16"
                          />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Input className="w-16" />
                        </td>
                        <td className="border border-gray-200 p-3">
                          <Button variant="outline" size="sm">UPDATE</Button>
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-200 p-3">Weekly</td>
                        <td className="border border-gray-200 p-3">
                          <span className="text-gray-500">MYR</span>
                        </td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3">
                          <Button variant="outline" size="sm">UPDATE</Button>
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-gray-200 p-3">Daily</td>
                        <td className="border border-gray-200 p-3">
                          <span className="text-gray-500">MYR</span>
                        </td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3"></td>
                        <td className="border border-gray-200 p-3">
                          <Button variant="outline" size="sm">UPDATE</Button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-4">Customized Rate Card Settings</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Choose DSP</Label>
                      <Select value={formData.chooseDsp} onValueChange={(value) => updateFormData("chooseDsp", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Please choose DSP" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Google DV360">Google DV360</SelectItem>
                          <SelectItem value="The Trade Desk">The Trade Desk</SelectItem>
                          <SelectItem value="Amazon DSP">Amazon DSP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Add a Buyer</Label>
                      <Select value={formData.addBuyer} onValueChange={(value) => updateFormData("addBuyer", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Please Choose Buyer" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Buyer 1">Buyer 1</SelectItem>
                          <SelectItem value="Buyer 2">Buyer 2</SelectItem>
                          <SelectItem value="Buyer 3">Buyer 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Expiry Date</Label>
                      <Input 
                        type="date"
                        value={formData.expiryDate}
                        onChange={(e) => updateFormData("expiryDate", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <Button variant="outline" size="sm">Add Buyer</Button>
                    <Button variant="outline" size="sm">Click the image to see buyer list →</Button>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              {currentStep > 1 ? (
                <Button 
                  variant="outline"
                  onClick={() => setCurrentStep(currentStep - 1)}
                >
                  Previous
                </Button>
              ) : (
                <Button 
                  variant="outline"
                  onClick={() => setLocation("/registry")}
                >
                  Cancel
                </Button>
              )}

              {currentStep < 4 ? (
                <Button 
                  onClick={() => setCurrentStep(currentStep + 1)}
                >
                  Update & Proceed
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit}
                  disabled={updateInventoryMutation.isPending}
                >
                  {updateInventoryMutation.isPending ? "Updating..." : "Update & Proceed"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}