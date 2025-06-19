import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { ArrowLeft, Download, Share2, Edit, MapPin, Bell, User, MoreVertical, X, MessageSquare, FolderOpen, FileText, Receipt, Archive, Trash2, RefreshCw, RotateCcw, Shield, CheckCircle, Camera } from "lucide-react";
import { useLocation } from "wouter";
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { Campaign } from "@shared/schema";

export default function ReviewCampaignPage() {
  const [, setLocation] = useLocation();
  const [showInvoicePanel, setShowInvoicePanel] = useState(false);
  const [showDealHistoryPanel, setShowDealHistoryPanel] = useState(false);
  const [invoiceSplits, setInvoiceSplits] = useState([
    {
      id: 1,
      amount: 550000,
      dueDate: "2025-07-15",
      paymentTerms: 45,
      description: "Monthly Invoice 1 of 12"
    }
  ]);
  const [splitType, setSplitType] = useState("monthly");
  const [totalInvoiceAmount] = useState(660000);

  const addInvoiceSplit = () => {
    const newSplit = {
      id: Date.now(),
      amount: Math.round(totalInvoiceAmount / (invoiceSplits.length + 1)),
      dueDate: new Date(Date.now() + (invoiceSplits.length + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: 45,
      description: `Invoice ${invoiceSplits.length + 1}`
    };
    setInvoiceSplits([...invoiceSplits, newSplit]);
  };

  const removeInvoiceSplit = (id: number) => {
    if (invoiceSplits.length > 1) {
      setInvoiceSplits(invoiceSplits.filter(split => split.id !== id));
    }
  };

  const updateInvoiceSplit = (id: number, field: string, value: any) => {
    setInvoiceSplits(invoiceSplits.map(split => 
      split.id === id ? { ...split, [field]: value } : split
    ));
  };

  const generateSplitsByType = (type: string) => {
    let numberOfSplits = 1;
    let description = "Single Invoice";
    
    switch(type) {
      case "monthly":
        numberOfSplits = 12;
        description = "Monthly Invoice";
        break;
      case "quarterly":
        numberOfSplits = 4;
        description = "Quarterly Invoice";
        break;
      case "bi-annual":
        numberOfSplits = 2;
        description = "Bi-Annual Invoice";
        break;
      case "annual":
        numberOfSplits = 1;
        description = "Annual Invoice";
        break;
    }

    const amountPerSplit = Math.round(totalInvoiceAmount / numberOfSplits);
    const newSplits = Array.from({ length: numberOfSplits }, (_, index) => ({
      id: Date.now() + index,
      amount: amountPerSplit,
      dueDate: new Date(Date.now() + (index + 1) * (365 / numberOfSplits) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: 45,
      description: `${description} ${index + 1} of ${numberOfSplits}`
    }));

    setInvoiceSplits(newSplits);
    setSplitType(type);
  };

  const totalSplitAmount = invoiceSplits.reduce((sum, split) => sum + split.amount, 0);

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const campaign = campaigns?.[0];

  if (!campaign) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setLocation("/campaigns")}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <div className="text-sm text-gray-500">PREMIUM FAST</div>
                <div className="text-xl font-semibold text-red-600">PROPOSAL</div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">1</div>
              </div>
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Campaign Info Box */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-5 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Campaign:</span>
                <div className="font-medium">{campaign.name}</div>
              </div>
              <div>
                <span className="text-gray-500">Brand:</span>
                <div className="font-medium">{campaign.client}</div>
              </div>
              <div>
                <span className="text-gray-500">Period:</span>
                <div className="font-medium">{campaign.startDate} - {campaign.endDate}</div>
              </div>
              <div>
                <span className="text-gray-500">Total Cost:</span>
                <div className="font-medium">$50,000</div>
              </div>
              <div>
                <span className="text-gray-500">Est. Impressions:</span>
                <div className="font-medium">5.7M</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex justify-end space-x-4">
            <Button variant="outline" className="border-red-300 text-red-500 hover:bg-red-50 px-6 py-2 rounded-full" onClick={() => setLocation("/deals/plan-campaign")}>
              Edit
            </Button>
            <Button variant="outline" className="border-gray-300 text-gray-600 hover:bg-gray-50 px-6 py-2 rounded-full">
              Download
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-gray-300 text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-full">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {/* Primary Actions */}
                <DropdownMenuItem onClick={() => setLocation("/optimise/schedule-based")}>
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Optimise
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/deals/plan-campaign")}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reopen
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Shield className="w-4 h-4 mr-2" />
                  Reserve
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Book
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  <X className="w-4 h-4 mr-2" />
                  Reject
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                {/* Secondary Actions */}
                <DropdownMenuItem onClick={() => setShowDealHistoryPanel(true)}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Deal History
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/campaigns/assign-creatives/1")}>
                  <FolderOpen className="w-4 h-4 mr-2" />
                  Creatives
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/campaigns/delivery-summary/1")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Delivery Summary
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/campaigns/proof-of-play/1")}>
                  <Camera className="w-4 h-4 mr-2" />
                  Proof of Play
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowInvoicePanel(true)}>
                  <Receipt className="w-4 h-4 mr-2" />
                  Invoice
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem>
                  <Archive className="w-4 h-4 mr-2" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Main Content - Proposal Document */}
        <div className="flex-1 bg-white px-6 py-6 overflow-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Page 1: Title Page with Hero Image */}
            <div className="relative bg-black rounded-lg overflow-hidden h-96 flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60"></div>
              <div className="absolute inset-0" 
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'%3E%3Crect width='800' height='400' fill='%23000'/%3E%3Cimage href='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=' x='0' y='0' width='800' height='400'/%3E%3Ctext x='50' y='200' fill='%23ff0066' font-family='Arial, sans-serif' font-size='48' font-weight='bold'%3ECAMPAIGN%3C/text%3E%3Ctext x='50' y='250' fill='white' font-family='Arial, sans-serif' font-size='32'%3EPROPOSAL%3C/text%3E%3C/svg%3E")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}>
              </div>
              <div className="relative z-10 text-center text-white">
                <h1 className="text-6xl font-bold mb-4">
                  <span className="text-red-500">CAMPAIGN</span>
                </h1>
                <h2 className="text-4xl font-light">PROPOSAL</h2>
              </div>
            </div>

            {/* Page 2: Campaign Overview */}
            <div className="bg-white border rounded-lg p-8">
              <div className="border-l-4 border-blue-600 pl-6 mb-8">
                <h2 className="text-2xl font-bold text-blue-600 mb-2">Campaign Overview</h2>
                <p className="text-gray-600">Comprehensive advertising solution for maximum reach and impact</p>
              </div>
              
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Campaign Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Campaign Name:</span>
                      <span className="font-medium">{campaign.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Brand:</span>
                      <span className="font-medium">{campaign.client}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">{campaign.startDate} - {campaign.endDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Agency:</span>
                      <span className="font-medium">{campaign.agency}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Key Metrics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Inventories:</span>
                      <span className="font-medium">{campaign.inventories}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Deal Type:</span>
                      <span className="font-medium">{campaign.dealType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="font-medium text-green-600">Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Booking Source:</span>
                      <span className="font-medium">{campaign.bookingSource}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Page 3: Inventory Summary with Schedule Tags */}
            <div className="bg-white border rounded-lg p-8">
              <div className="border-l-4 border-green-600 pl-6 mb-8">
                <h2 className="text-2xl font-bold text-green-600 mb-2">Inventory Summary</h2>
                <p className="text-gray-600">Selected advertising locations and formats with schedule tags</p>
              </div>
              
              <div className="space-y-6">
                {/* Digital Billboard Alpha */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">Digital Billboard Alpha</h3>
                      <p className="text-sm text-gray-600">Downtown Plaza - Digital LED</p>
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">Digital</Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded">
                      <div>
                        <div className="text-sm text-gray-600">Schedule 1: Jul 25 - Jul 31, 2022</div>
                        <div className="text-sm font-medium">SOV: 10% | Ad Plays: 2,400</div>
                        <div className="flex gap-1 mt-2">
                          <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">SAB</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">$3,500</div>
                        <div className="text-sm text-gray-600">Weekly Rate</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded">
                      <div>
                        <div className="text-sm text-gray-600">Schedule 2: Aug 01 - Aug 31, 2022</div>
                        <div className="text-sm font-medium">SOV: 15% | Ad Plays: 3,600</div>
                        <div className="flex gap-1 mt-2">
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">GB</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">$4,200</div>
                        <div className="text-sm text-gray-600">Weekly Rate</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Static Billboard Beta */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">Static Billboard Beta</h3>
                      <p className="text-sm text-gray-600">Shopping Center - Static</p>
                    </div>
                    <Badge variant="outline" className="bg-gray-50 text-gray-700">Static</Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded">
                    <div>
                      <div className="text-sm text-gray-600">Schedule: Jul 25 - Jul 31, 2022</div>
                      <div className="text-sm font-medium">SOV: 100% | Static Display</div>
                      <div className="flex gap-1 mt-2">
                        <span className="text-xs text-gray-500">No tags assigned</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">$2,200</div>
                      <div className="text-sm text-gray-600">Weekly Rate</div>
                    </div>
                  </div>
                </div>

                {/* Digital Billboard Gamma */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">Digital Billboard Gamma</h3>
                      <p className="text-sm text-gray-600">Business District - Digital LCD</p>
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">Digital</Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded">
                      <div>
                        <div className="text-sm text-gray-600">Schedule 1: Jul 25 - Jul 31, 2022</div>
                        <div className="text-sm font-medium">SOV: 5% | Ad Plays: 1,800</div>
                        <div className="flex gap-1 mt-2">
                          <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">SAB</Badge>
                          <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">Premium</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">$2,800</div>
                        <div className="text-sm text-gray-600">Weekly Rate</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded">
                      <div>
                        <div className="text-sm text-gray-600">Schedule 2: Aug 01 - Aug 31, 2022</div>
                        <div className="text-sm font-medium">SOV: 20% | Ad Plays: 7,200</div>
                        <div className="flex gap-1 mt-2">
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">GB</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">$5,400</div>
                        <div className="text-sm text-gray-600">Weekly Rate</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags Legend */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Schedule Tags Legend</h4>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">SAB</Badge>
                    <span className="text-sm text-blue-800">Special Advertising Block</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">GB</Badge>
                    <span className="text-sm text-blue-800">General Block</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">Premium</Badge>
                    <span className="text-sm text-blue-800">Premium Placement</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Page 4: Performance Expectations */}
            <div className="bg-white border rounded-lg p-8">
              <div className="border-l-4 border-purple-600 pl-6 mb-8">
                <h2 className="text-2xl font-bold text-purple-600 mb-2">Performance Projections</h2>
                <p className="text-gray-600">Expected reach and engagement metrics</p>
              </div>
              
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-6 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600 mb-2">5.7M</div>
                  <div className="text-sm text-gray-600">Total Impressions</div>
                </div>
                <div className="text-center p-6 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600 mb-2">727K</div>
                  <div className="text-sm text-gray-600">Unique Reach</div>
                </div>
                <div className="text-center p-6 bg-orange-50 rounded-lg">
                  <div className="text-3xl font-bold text-orange-600 mb-2">7.89</div>
                  <div className="text-sm text-gray-600">Average Frequency</div>
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-semibold mb-4">Cost Breakdown</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Media Costs:</span>
                    <span className="font-medium">$30,500</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Production Fees:</span>
                    <span className="font-medium">$5,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Management Fees:</span>
                    <span className="font-medium">$3,500</span>
                  </div>
                  <hr className="my-3" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Investment:</span>
                    <span>$39,000</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Page 5: Next Steps */}
            <div className="bg-white border rounded-lg p-8">
              <div className="border-l-4 border-red-600 pl-6 mb-8">
                <h2 className="text-2xl font-bold text-red-600 mb-2">Next Steps</h2>
                <p className="text-gray-600">Ready to proceed with your campaign</p>
              </div>
              
              <div className="text-center">
                <p className="text-lg text-gray-700 mb-8">
                  We're excited to help you reach your advertising goals with this comprehensive campaign proposal.
                </p>
                
                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold mb-2">Campaign Launch</h3>
                    <p className="text-sm text-gray-600">Ready to start within 5 business days of approval</p>
                  </div>
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold mb-2">Creative Support</h3>
                    <p className="text-sm text-gray-600">Full design and production assistance available</p>
                  </div>
                </div>
                
                <div className="text-2xl font-bold text-gray-800 mb-4">
                  Thank You!
                </div>
                <p className="text-gray-600">
                  Contact us today to move forward with this exciting advertising opportunity.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Invoice Side Panel */}
      {showInvoicePanel && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-1/2 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              {/* Panel Header */}
              <div className="flex items-center justify-between p-4 border-b bg-blue-600 text-white">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">Landmark Demo \ Invoice</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowInvoicePanel(false)}
                  className="text-white hover:bg-blue-700"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Invoice Content */}
              <div className="flex-1 overflow-auto p-6 bg-gray-50">
                {/* Company Header */}
                <div className="bg-white rounded-lg p-6 mb-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                        MW
                      </div>
                      <div>
                        <div className="font-bold text-lg">Moving Walls Sdn Bhd</div>
                        <div className="text-sm text-gray-600">15-5-8, Level 5, Enterprise 4, Technology Park Malaysia,</div>
                        <div className="text-sm text-gray-600">57000 Bukit Jalil,</div>
                        <div className="text-sm text-gray-600">Wilayah Persekutuan Kuala Lumpur,</div>
                        <div className="text-sm text-gray-600">Malaysia</div>
                      </div>
                    </div>
                    <Button variant="outline" className="flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      Download All Invoices
                    </Button>
                  </div>
                </div>

                {/* Invoice Splitting Controls */}
                <div className="bg-white rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Invoice Splitting Options</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Split Type</label>
                      <Select value={splitType} onValueChange={generateSplitsByType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="annual">Annual (1 invoice)</SelectItem>
                          <SelectItem value="bi-annual">Bi-Annual (2 invoices)</SelectItem>
                          <SelectItem value="quarterly">Quarterly (4 invoices)</SelectItem>
                          <SelectItem value="monthly">Monthly (12 invoices)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Total Campaign Amount</label>
                      <div className="text-lg font-semibold text-blue-600">MYR {totalInvoiceAmount.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-gray-600">
                      {invoiceSplits.length} invoice(s) • Total: MYR {totalSplitAmount.toLocaleString()}
                      {totalSplitAmount !== totalInvoiceAmount && (
                        <span className="text-red-600 ml-2">
                          (Difference: MYR {(totalInvoiceAmount - totalSplitAmount).toLocaleString()})
                        </span>
                      )}
                    </div>
                    <Button variant="outline" size="sm" onClick={addInvoiceSplit}>
                      Add Custom Split
                    </Button>
                  </div>

                  {/* Invoice Splits List */}
                  <div className="space-y-3 max-h-64 overflow-auto">
                    {invoiceSplits.map((split, index) => (
                      <div key={split.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="flex-1 grid grid-cols-4 gap-3">
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Description</label>
                            <input
                              type="text"
                              value={split.description}
                              onChange={(e) => updateInvoiceSplit(split.id, 'description', e.target.value)}
                              className="w-full text-sm border rounded px-2 py-1"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Amount (MYR)</label>
                            <input
                              type="number"
                              value={split.amount}
                              onChange={(e) => updateInvoiceSplit(split.id, 'amount', parseInt(e.target.value))}
                              className="w-full text-sm border rounded px-2 py-1"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Due Date</label>
                            <input
                              type="date"
                              value={split.dueDate}
                              onChange={(e) => updateInvoiceSplit(split.id, 'dueDate', e.target.value)}
                              className="w-full text-sm border rounded px-2 py-1"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Payment Terms (days)</label>
                            <input
                              type="number"
                              value={split.paymentTerms}
                              onChange={(e) => updateInvoiceSplit(split.id, 'paymentTerms', parseInt(e.target.value))}
                              className="w-full text-sm border rounded px-2 py-1"
                            />
                          </div>
                        </div>
                        {invoiceSplits.length > 1 && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => removeInvoiceSplit(split.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Individual Invoice Details */}
                <div className="space-y-4">
                  {invoiceSplits.map((split, index) => (
                    <div key={split.id} className="bg-white rounded-lg p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h2 className="text-lg font-bold">Invoice #{index + 1}</h2>
                          <div className="text-blue-600 font-medium">MA-MOV-MY-JUN-25-32259-{29 + index}</div>
                          <div className="text-sm text-gray-600">{split.description}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">MYR {split.amount.toLocaleString()}</div>
                          <div className="text-sm text-gray-600">Due: {new Date(split.dueDate).toLocaleDateString()}</div>
                          <div className="text-sm text-gray-600">Terms: {split.paymentTerms} days</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-8 mb-6">
                        {/* Prepared For */}
                        <div>
                          <h3 className="font-semibold mb-2">PREPARED FOR</h3>
                          <div className="text-sm">
                            <div className="font-medium">Moving Walls Sdn Bhd</div>
                            <div className="text-gray-600">31, Jalan R6, Kingsbridge Manor</div>
                            <div className="text-gray-600">Johor-eesburg</div>
                            <div className="text-gray-600">Malaysia - 2091</div>
                            <div className="text-gray-600 mt-1">Tel: +60108623103</div>
                          </div>
                          <div className="mt-4 text-sm">
                            <div className="font-medium">Summary of payments for Landmark Demo</div>
                            <div className="text-gray-600">Payment to be cleared within {split.paymentTerms} days of the invoice prepared date.</div>
                            <div className="text-gray-600">Seat Id: 2000965</div>
                            <div className="text-gray-600">Pay in MYR</div>
                          </div>
                        </div>

                        {/* Prepared Date */}
                        <div className="text-right">
                          <h3 className="font-semibold mb-2">PREPARED DATE</h3>
                          <div className="text-sm">Jun 13, 2025</div>
                        </div>
                      </div>

                      {/* Cost Breakdown */}
                      <div className="border rounded-lg p-4 mb-6">
                        <div className="text-sm text-gray-600 mb-4">
                          The Media Cost is the raw media cost payable to the publisher (media owners). This cost excludes any applicable charges / additional fees / taxes and is updated real-time to the advertiser seat.
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="font-medium">Media Cost (Split {index + 1})</span>
                            <span className="font-medium">MYR {Math.round(split.amount * 0.76).toLocaleString()}</span>
                          </div>
                          <div className="text-sm text-gray-600">Summary of media cost charged to advertiser's seat (inclusive of non-invoiced custom fees)</div>
                          
                          <div className="flex justify-between">
                            <span>Custom Fee (10%)</span>
                            <span>MYR {Math.round(split.amount * 0.076).toLocaleString()}</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span>Sub-Total</span>
                            <span>MYR {Math.round(split.amount * 0.836).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Final Totals */}
                      <div className="space-y-2 border-t pt-4">
                        <div className="flex justify-between font-medium">
                          <span>Sub-Total</span>
                          <span>MYR {Math.round(split.amount * 0.836).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tech fee (20%)</span>
                          <span>MYR {Math.round(split.amount * 0.164).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg border-t pt-2">
                          <span>Total Amount</span>
                          <span>MYR {split.amount.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Payment Instructions */}
                      <div className="mt-8 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
                        <p>To ensure that we correctly match your payment, always refer to the invoice numbers when making your payment. If paying for multiple invoices, send an email to maxlmx@movingwalls.com with your company name, seat id and total payment amount. Do not miss to list the invoice numbers and respective amounts in the email.</p>
                      </div>

                      <div className="mt-4 flex justify-end">
                        <Button variant="outline" className="flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Download Invoice #{index + 1}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deal History Side Panel */}
      {showDealHistoryPanel && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-3/4 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              {/* Panel Header */}
              <div className="flex items-center justify-between p-4 border-b bg-red-500 text-white">
                <div className="flex items-center gap-2">
                  <span className="mr-2">🔄</span>
                  <span className="text-lg font-semibold">Deal History</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowDealHistoryPanel(false)}
                  className="text-white hover:bg-red-600"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Deal History Content */}
              <div className="flex-1 overflow-auto p-6 bg-gray-50">
                {/* Header Info */}
                <div className="bg-white rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Dates</h3>
                      <p className="text-sm text-gray-600">Jun 01,2025 - Jun 15,2025</p>
                    </div>
                    <Button variant="outline" className="text-red-500 border-red-300 hover:bg-red-50">
                      Back
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600">5 records found</div>
                </div>

                {/* Deal History Table */}
                <div className="bg-white rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Change Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Created By
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Field Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Billboard Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Previous Value
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Current Value
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Media Owner Name
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">14-Jun-2025</td>
                          <td className="px-4 py-3 text-sm text-gray-900">outsignage</td>
                          <td className="px-4 py-3 text-sm text-blue-600">Campaign Status</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                          <td className="px-4 py-3 text-sm text-gray-600">BOOKING RESERVED</td>
                          <td className="px-4 py-3 text-sm text-gray-600">BOOKING APPROVED</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">14-Jun-2025</td>
                          <td className="px-4 py-3 text-sm text-gray-900">outsignage</td>
                          <td className="px-4 py-3 text-sm text-blue-600">Campaign Status</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                          <td className="px-4 py-3 text-sm text-gray-600">NEGOTIATION_APPROVED</td>
                          <td className="px-4 py-3 text-sm text-gray-600">BOOKING RESERVED</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">14-Jun-2025</td>
                          <td className="px-4 py-3 text-sm text-gray-900">outsignage</td>
                          <td className="px-4 py-3 text-sm text-blue-600">Campaign Status</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                          <td className="px-4 py-3 text-sm text-gray-600">UNDER_NEGOTIATION</td>
                          <td className="px-4 py-3 text-sm text-gray-600">NEGOTIATION_APPROVED</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">14-Jun-2025</td>
                          <td className="px-4 py-3 text-sm text-gray-900">outsignage</td>
                          <td className="px-4 py-3 text-sm text-blue-600">Campaign Status</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                          <td className="px-4 py-3 text-sm text-gray-600">PROPOSAL GENERATED</td>
                          <td className="px-4 py-3 text-sm text-gray-600">UNDER_NEGOTIATION</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">14-Jun-2025</td>
                          <td className="px-4 py-3 text-sm text-gray-900">outsignage</td>
                          <td className="px-4 py-3 text-sm text-blue-600">Campaign Status</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                          <td className="px-4 py-3 text-sm text-gray-600">BOOKING_DRAFT</td>
                          <td className="px-4 py-3 text-sm text-gray-600">PROPOSAL GENERATED</td>
                          <td className="px-4 py-3 text-sm text-gray-900">Not disclosed</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-700">
                        <span>Showing 1 to 5 of 5 results</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" disabled className="text-gray-400">
                          First
                        </Button>
                        <Button variant="outline" size="sm" disabled className="text-gray-400">
                          &lt;
                        </Button>
                        <span className="px-3 py-1 text-sm bg-blue-600 text-white rounded">1</span>
                        <Button variant="outline" size="sm" disabled className="text-gray-400">
                          &gt;
                        </Button>
                        <Button variant="outline" size="sm" disabled className="text-gray-400">
                          Last
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}