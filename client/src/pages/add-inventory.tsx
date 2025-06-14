import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { MapPin, Upload, Clock, Settings, TrendingUp, Zap, ArrowLeft, Bell, User } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AddInventoryPage() {
  const [location, setLocation] = useLocation();
  const [match, params] = useRoute("/add-inventory/:type");
  const inventoryType = params?.type || "Digital Billboard";
  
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
    imageUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop"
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
      setLocation("/registry");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create inventory",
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
      inventoryType: inventoryType,
      size: formData.billboardSize,
      venueType: formData.category,
      resolution: inventoryType.startsWith("Digital") ? "1920 x 1080" : null,
      illumination: inventoryType.startsWith("Classic") ? "LED Backlit" : null,
      routeInfo: null,
      storeCategory: null,
      audioFormat: inventoryType.includes("Network") ? "MP3" : null,
      furnitureType: null,
      format: inventoryType.startsWith("Digital") ? "LED" : "Static Poster",
      digitalPrice: null,
      staticPrice: null,
      weeklyPrice: formData.weeklyRate,
      monthly4Price: formData.monthlyRate,
      yearlyPrice: null,
      cpmRate: formData.cpmRate,
      mapCoordinates: `${formData.latitude}, ${formData.longitude}`,
      side: "A",
      imageUrl: formData.imageUrl,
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
                <Label>Reference ID</Label>
                <Input
                  value={formData.referenceId}
                  onChange={(e) => updateField("referenceId", e.target.value)}
                  placeholder="MW-NYC-45620"
                />
              </div>
            </div>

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
            </div>

            <div>
              <Label>Location</Label>
              <Textarea
                value={formData.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Times Square, NYC"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Specifications</h3>
                
                <div>
                  <Label>No of Panels (Max: 6)</Label>
                  <Input defaultValue="1" />
                </div>

                <div>
                  <Label>No of Screens</Label>
                  <Input defaultValue="3" />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Screen Resolution</Button>
                  <Button variant="outline" size="sm">Creative Resolution</Button>
                </div>

                <div>
                  <Label>Lead Time (in Days)</Label>
                  <Input defaultValue="5" />
                </div>

                <div>
                  <Label>Inventory Size</Label>
                  <Input
                    value={formData.billboardSize}
                    onChange={(e) => updateField("billboardSize", e.target.value)}
                    placeholder="14x48"
                  />
                </div>

                <div>
                  <Label>Height from the floor (m)</Label>
                  <Input defaultValue="0" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Road Side Inventory</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Content Approval</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Sell as Network</Label>
                    <Switch />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Player Specifications</h3>
                
                <div>
                  <Label>Player Software</Label>
                  <Select defaultValue="CS Play">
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
                  <Select defaultValue="Mp4">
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
                  <Select defaultValue="JPG">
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
                  <Label>Language Support</Label>
                  <Input defaultValue="English and Malay" />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Webcam Specifications</h3>
                <p className="text-sm text-gray-600">Configure the surveillance camera that captures Proof of Play images every 10 seconds</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Camera IP Address</Label>
                    <Input placeholder="192.168.1.100" />
                  </div>
                  <div>
                    <Label>Camera Port</Label>
                    <Input placeholder="8080" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Camera Username</Label>
                    <Input placeholder="admin" />
                  </div>
                  <div>
                    <Label>Camera Password</Label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Image Resolution</Label>
                    <Select defaultValue="1920x1080">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1920x1080">1920x1080 (Full HD)</SelectItem>
                        <SelectItem value="1280x720">1280x720 (HD)</SelectItem>
                        <SelectItem value="3840x2160">3840x2160 (4K)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Capture Interval</Label>
                    <Select defaultValue="10">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 seconds</SelectItem>
                        <SelectItem value="10">10 seconds</SelectItem>
                        <SelectItem value="15">15 seconds</SelectItem>
                        <SelectItem value="30">30 seconds</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Camera Protocol</Label>
                    <Select defaultValue="RTSP">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="RTSP">RTSP</SelectItem>
                        <SelectItem value="HTTP">HTTP</SelectItem>
                        <SelectItem value="ONVIF">ONVIF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Camera Status</Label>
                    <div className="flex items-center space-x-2 pt-2">
                      <Switch />
                      <span className="text-sm text-gray-600">Active</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Label>RTSP Stream URL</Label>
                  <Input placeholder="rtsp://192.168.1.100:554/stream1" />
                  <p className="text-xs text-gray-500 mt-1">Full URL path for camera stream access</p>
                </div>

                <div>
                  <Label>Storage Location</Label>
                  <Input placeholder="/storage/cameras/site_001/" />
                  <p className="text-xs text-gray-500 mt-1">Local or cloud storage path for captured images</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                Recommended Picture Resolution 1080 px X 1080 px
              </p>
              <Button className="mb-6">Upload Asset</Button>
              
              <div className="bg-gray-100 rounded-lg p-8 mb-4">
                <div className="w-full h-64 bg-white rounded-lg flex items-center justify-center">
                  <Upload className="w-12 h-12 text-gray-400" />
                </div>
              </div>

              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-12 h-12 bg-gray-200 rounded"></div>
                ))}
              </div>

              <div className="flex justify-center gap-2">
                <Button variant="outline">Assign</Button>
                <Button variant="outline">Delete</Button>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Spot Configuration</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Screen Start Time</Label>
                    <Input defaultValue="10:00 AM" />
                  </div>
                  <div>
                    <Label>Screen End Time</Label>
                    <Input defaultValue="10:00 PM" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Spot Duration (seconds)</Label>
                    <Input defaultValue="15" />
                  </div>
                  <div>
                    <Label>Spots per hour</Label>
                    <Input defaultValue="20" />
                  </div>
                </div>

                <div>
                  <Label>Mode of Operation</Label>
                  <Select defaultValue="Spot Based">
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

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Other Configuration</h3>
                
                <div>
                  <Label>Nearby POI</Label>
                  <Textarea
                    defaultValue="Anytime Fitness,Starbucks,Mobile,Watson"
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Exposure</Label>
                  <Input defaultValue="1 Checked" />
                </div>

                <div>
                  <Label>Available Days</Label>
                  <Input defaultValue="All Available Days Selected" />
                </div>

                <div>
                  <Label>Timezone</Label>
                  <Select defaultValue="Asia/Kuala_Lumpur">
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
                Last Modified By: System | Last Modified Date: 09-Jun-2025
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <Label>Duration (sec)</Label>
                <Select defaultValue="15">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 secs</SelectItem>
                    <SelectItem value="30">30 secs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Content Management Fees</Label>
                <Input defaultValue="0" />
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 border-b">Rate Type</th>
                    <th className="text-left p-3 border-b">Rate</th>
                    <th className="text-left p-3 border-b">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3">SPOT</td>
                    <td className="p-3">
                      <Input defaultValue="MYR 333" className="w-32" />
                    </td>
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
                    <td className="p-3">
                      <Button size="sm" variant="outline">UPDATE</Button>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3">Daily</td>
                    <td className="p-3">
                      <Input defaultValue="MYR 200" className="w-32" />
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

      case 6:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">AEON Mall AU2 Setiawangsa</h3>
              <div className="text-sm text-gray-500">
                Last Modified By: System | Last Modified Date: 09-Jun-2025
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div>
                <Label>Deal Types</Label>
                <Select defaultValue="Programmatic Guaranteed">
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
                <Select defaultValue="15 secs">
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

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 border-b">Deal Types</th>
                    <th className="text-left p-3 border-b">eCPM Rate (Local)</th>
                    <th className="text-left p-3 border-b">eCPM Rate (USD)</th>
                    <th className="text-left p-3 border-b">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3">Programmatic Guaranteed</td>
                    <td className="p-3">
                      <Input
                        value={formData.cpmRate}
                        onChange={(e) => updateField("cpmRate", e.target.value)}
                        className="w-24"
                      />
                    </td>
                    <td className="p-3">
                      <Input defaultValue="USD 7.50" className="w-32" />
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
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/registry")}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Registry
              </Button>
              <span className="text-mw-red text-xl font-semibold">ADD INVENTORY</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-xs text-gray-500">Powered by Translate</div>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">1</div>
              </div>
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-6xl mx-auto p-6">
            {/* Form Header */}
            <div className="bg-white rounded-lg shadow-sm border mb-6 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-semibold">ADD INVENTORY</span>
                  <span className="text-blue-600 text-sm">{inventoryType.toUpperCase()}</span>
                </div>
                <div className="text-sm text-gray-500">
                  Inventory Name: <span className="font-medium">{formData.name}</span>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="flex items-center justify-between">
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
            </div>

            {/* Step Content */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              {renderStepContent()}
            </div>

            {/* Navigation Buttons */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex justify-between items-center">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}