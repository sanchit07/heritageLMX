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
import { MapPin, Upload, Clock, Settings, TrendingUp, Zap, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Billboard } from "@shared/schema";

export default function EditInventoryPage() {
  const [location, setLocation] = useLocation();
  const [match, params] = useRoute("/edit-inventory/:id");
  const inventoryId = params?.id ? parseInt(params.id) : 0;
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "AEON Mall AU2 Setiawangsa",
    referenceId: "MW-NYC-45620",
    location: "Times Square, NYC",
    latitude: "40.7580",
    longitude: "-73.9855",
    country: "Malaysia",
    state: "Kuala Lumpur",
    district: "Kuala Lumpur",
    billboardSize: "14x48",
    category: "Indoor",
    weeklyRate: "MYR 1500",
    monthlyRate: "MYR 6000",
    cpmRate: "MYR 31",
    imageUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
    inventoryType: "Digital"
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
      const inv = inventory as Billboard;
      setFormData({
        name: inv.name || "AEON Mall AU2 Setiawangsa",
        referenceId: inv.referenceId || "MW-NYC-45620",
        location: inv.location || "Times Square, NYC",
        latitude: inv.mapCoordinates?.split(',')[0] || "40.7580",
        longitude: inv.mapCoordinates?.split(',')[1] || "-73.9855",
        country: "Malaysia",
        state: "Kuala Lumpur",
        district: "Kuala Lumpur",
        billboardSize: inv.size || "14x48",
        category: inv.venueType || "Indoor",
        weeklyRate: inv.weeklyPrice || "MYR 1500",
        monthlyRate: inv.monthly4Price || "MYR 6000",
        cpmRate: inv.cpmRate || "MYR 31",
        imageUrl: inv.imageUrl || "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
        inventoryType: inv.inventoryType || "Digital"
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
        description: "Inventory updated successfully"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/billboards"] });
      setLocation("/registry");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update inventory",
        variant: "destructive"
      });
    }
  });

  const updateField = (field: string, value: string | boolean) => {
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
    const inventoryData = {
      name: formData.name,
      referenceId: formData.referenceId,
      location: formData.location,
      inventoryType: formData.inventoryType,
      size: formData.billboardSize,
      venueType: formData.category,
      imageUrl: formData.imageUrl,
      weeklyPrice: formData.weeklyRate,
      monthly4Price: formData.monthlyRate,
      cpmRate: formData.cpmRate,
      mapCoordinates: `${formData.latitude},${formData.longitude}`,
      status: "available"
    };

    updateInventoryMutation.mutate(inventoryData);
  };

  const steps = [
    { number: 1, title: "Location", icon: MapPin },
    { number: 2, title: "Specifications", icon: Settings },
    { number: 3, title: "Add Media", icon: Upload },
    { number: 4, title: "Configurations", icon: Clock },
    { number: 5, title: "Traditional Rate", icon: TrendingUp },
    { number: 6, title: "Programmatic Rate", icon: Zap }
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
            <div className="text-sm text-gray-500 mt-1">{formData.inventoryType?.toUpperCase() || 'DIGITAL'}</div>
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

        {/* Step Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            {/* Step 1: Location */}
            {currentStep === 1 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="name">Inventory Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Enter inventory name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="referenceId">Reference ID *</Label>
                    <Input
                      id="referenceId"
                      value={formData.referenceId}
                      onChange={(e) => updateField("referenceId", e.target.value)}
                      placeholder="MW-NYC-45620"
                    />
                  </div>

                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      placeholder="Enter location"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Map Location</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Search Location
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Latitude</Label>
                      <Input
                        value={formData.latitude}
                        onChange={(e) => updateField("latitude", e.target.value)}
                        placeholder="40.7580"
                      />
                    </div>
                    <div>
                      <Label>Longitude</Label>
                      <Input
                        value={formData.longitude}
                        onChange={(e) => updateField("longitude", e.target.value)}
                        placeholder="-73.9855"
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

                  <div className="grid grid-cols-3 gap-4">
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
                          <SelectItem value="Petaling Jaya">Petaling Jaya</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Size</Label>
                      <Input
                        value={formData.billboardSize}
                        onChange={(e) => updateField("billboardSize", e.target.value)}
                        placeholder="14x48"
                      />
                    </div>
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
                </div>
              </div>
            )}

            {/* Steps 2-6 with placeholder content */}
            {currentStep === 2 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Specifications</h3>
                <p className="text-gray-600">Specifications content for {formData.inventoryType} inventory...</p>
              </div>
            )}

            {currentStep === 3 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Add Media</h3>
                <div className="text-center py-12">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Upload inventory images</p>
                  <Button variant="outline">Upload Media</Button>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Configurations</h3>
                <p className="text-gray-600">Configuration settings for {formData.inventoryType} inventory...</p>
              </div>
            )}

            {currentStep === 5 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Traditional Rate</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label>Weekly Rate</Label>
                    <Input
                      value={formData.weeklyRate}
                      onChange={(e) => updateField("weeklyRate", e.target.value)}
                      placeholder="MYR 1500"
                    />
                  </div>
                  <div>
                    <Label>Monthly Rate</Label>
                    <Input
                      value={formData.monthlyRate}
                      onChange={(e) => updateField("monthlyRate", e.target.value)}
                      placeholder="MYR 6000"
                    />
                  </div>
                  <div>
                    <Label>CPM Rate</Label>
                    <Input
                      value={formData.cpmRate}
                      onChange={(e) => updateField("cpmRate", e.target.value)}
                      placeholder="MYR 31"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 6 && (
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Programmatic Rate</h3>
                <p className="text-gray-600">Programmatic settings for {formData.inventoryType} inventory...</p>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              <Button 
                variant="outline"
                onClick={currentStep === 1 ? () => setLocation("/registry") : handlePrevious}
              >
                {currentStep === 1 ? "Cancel" : "Previous"}
              </Button>

              <Button 
                onClick={currentStep === 6 ? handleSubmit : handleNext}
                disabled={currentStep === 6 && updateInventoryMutation.isPending}
              >
                {currentStep === 6 
                  ? (updateInventoryMutation.isPending ? "Updating..." : "Update & Proceed")
                  : "Next"
                }
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}