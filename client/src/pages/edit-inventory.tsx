import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Billboard } from "@shared/schema";

export default function EditInventoryPage() {
  const [location, setLocation] = useLocation();
  const [match, params] = useRoute("/edit-inventory/:id");
  const inventoryId = params?.id ? parseInt(params.id) : 0;
  
  const [formData, setFormData] = useState({
    name: "",
    referenceId: "",
    location: "",
    inventoryType: "",
    size: "",
    venueType: "",
    resolution: "",
    illumination: "",
    format: "",
    imageUrl: "",
    weeklyPrice: "",
    monthly4Price: "",
    cpmRate: "",
    mapCoordinates: ""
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
        name: inv.name || "",
        referenceId: inv.referenceId || "",
        location: inv.location || "",
        inventoryType: inv.inventoryType || "",
        size: inv.size || "",
        venueType: inv.venueType || "",
        resolution: inv.resolution || "",
        illumination: inv.illumination || "",
        format: inv.format || "",
        imageUrl: inv.imageUrl || "",
        weeklyPrice: inv.weeklyPrice || "",
        monthly4Price: inv.monthly4Price || "",
        cpmRate: inv.cpmRate || "",
        mapCoordinates: inv.mapCoordinates || ""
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
    updateInventoryMutation.mutate(formData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold mb-6">Edit Inventory Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Inventory Name</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => updateFormData("name", e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Reference ID</Label>
                  <Input 
                    value={formData.referenceId}
                    onChange={(e) => updateFormData("referenceId", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Location</Label>
                  <Input 
                    value={formData.location}
                    onChange={(e) => updateFormData("location", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Inventory Type</Label>
                  <Select value={formData.inventoryType} onValueChange={(value) => updateFormData("inventoryType", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Digital">Digital</SelectItem>
                      <SelectItem value="Classic">Classic</SelectItem>
                      <SelectItem value="Transit">Transit</SelectItem>
                      <SelectItem value="Network">Network</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Size</Label>
                  <Input 
                    value={formData.size}
                    onChange={(e) => updateFormData("size", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Venue Type</Label>
                  <Select value={formData.venueType || ""} onValueChange={(value) => updateFormData("venueType", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Outdoor">Outdoor</SelectItem>
                      <SelectItem value="Indoor">Indoor</SelectItem>
                      <SelectItem value="Transit">Transit</SelectItem>
                      <SelectItem value="Mall">Mall</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.inventoryType === "Digital" && (
                  <div>
                    <Label>Resolution</Label>
                    <Input 
                      value={formData.resolution || ""}
                      onChange={(e) => updateFormData("resolution", e.target.value)}
                      placeholder="e.g., 1920x1080"
                    />
                  </div>
                )}

                <div>
                  <Label>Illumination</Label>
                  <Select value={formData.illumination || ""} onValueChange={(value) => updateFormData("illumination", value)}>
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
                  <Label>Format</Label>
                  <Select value={formData.format || ""} onValueChange={(value) => updateFormData("format", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LED">LED</SelectItem>
                      <SelectItem value="LCD">LCD</SelectItem>
                      <SelectItem value="Static">Static</SelectItem>
                      <SelectItem value="Digital">Digital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Image URL</Label>
                  <Input 
                    value={formData.imageUrl}
                    onChange={(e) => updateFormData("imageUrl", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Weekly Price</Label>
                  <Input 
                    value={formData.weeklyPrice}
                    onChange={(e) => updateFormData("weeklyPrice", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Monthly (4 weeks) Price</Label>
                  <Input 
                    value={formData.monthly4Price}
                    onChange={(e) => updateFormData("monthly4Price", e.target.value)}
                  />
                </div>

                <div>
                  <Label>CPM Rate</Label>
                  <Input 
                    value={formData.cpmRate || ""}
                    onChange={(e) => updateFormData("cpmRate", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Map Coordinates</Label>
                  <Input 
                    value={formData.mapCoordinates}
                    onChange={(e) => updateFormData("mapCoordinates", e.target.value)}
                    placeholder="latitude,longitude"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between mt-8">
                <Button 
                  variant="outline"
                  onClick={() => setLocation("/registry")}
                >
                  Cancel
                </Button>

                <Button 
                  onClick={handleSubmit}
                  disabled={updateInventoryMutation.isPending}
                >
                  {updateInventoryMutation.isPending ? "Updating..." : "Update Inventory"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}