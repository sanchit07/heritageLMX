import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Calendar, DollarSign, Split, Plus, X, Receipt, Edit, Trash2 } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import type { Campaign } from "@shared/schema";

interface InvoiceData {
  id: string;
  invoiceNumber: string;
  brand: string;
  campaignIds: number[];
  totalAmount: number;
  status: "draft" | "sent" | "paid" | "overdue";
  createdDate: string;
  dueDate: string;
  splits: InvoiceSplit[];
}

interface InvoiceSplit {
  id: string;
  amount: number;
  dueDate: string;
  paymentTerms: number;
  description: string;
  status: "pending" | "paid" | "overdue";
}

export default function InvoicePage() {
  const [selectedBrand, setSelectedBrand] = useState("Moving Walls Sdn Bhd");
  const [selectedCampaigns, setSelectedCampaigns] = useState<number[]>([]);
  const [showSplitDialog, setShowSplitDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceData | null>(null);
  const [invoiceSplits, setInvoiceSplits] = useState<InvoiceSplit[]>([]);
  const [generatedInvoices, setGeneratedInvoices] = useState<InvoiceData[]>([
    {
      id: "inv-001",
      invoiceNumber: "MA-MOV-MY-JUN-25-32259-29",
      brand: "Moving Walls Sdn Bhd",
      campaignIds: [1],
      totalAmount: 660000,
      status: "sent",
      createdDate: "2025-06-13",
      dueDate: "2025-07-28",
      splits: [
        {
          id: "split-001",
          amount: 55000,
          dueDate: "2025-07-28",
          paymentTerms: 45,
          description: "Monthly Invoice 1 of 12",
          status: "pending"
        }
      ]
    }
  ]);

  const brands = [
    "Moving Walls Sdn Bhd",
    "Tech Corp Malaysia", 
    "Global Advertising Inc",
    "Creative Solutions Ltd"
  ];

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  // Filter campaigns by selected brand
  const brandCampaigns = campaigns?.filter(campaign => 
    campaign.client === selectedBrand || campaign.client === "Landmark Demo"
  ) || [];

  const totalAmount = brandCampaigns.reduce((sum, campaign) => sum + (campaign.budget || 0), 0);
  const selectedAmount = brandCampaigns
    .filter(campaign => selectedCampaigns.includes(campaign.id))
    .reduce((sum, campaign) => sum + (campaign.budget || 0), 0);

  const handleCampaignSelect = (campaignId: number, checked: boolean) => {
    if (checked) {
      setSelectedCampaigns([...selectedCampaigns, campaignId]);
    } else {
      setSelectedCampaigns(selectedCampaigns.filter(id => id !== campaignId));
    }
  };

  const generateInvoice = () => {
    if (selectedCampaigns.length === 0) return;

    const newInvoice: InvoiceData = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `MA-MOV-MY-JUN-25-${32259 + generatedInvoices.length}`,
      brand: selectedBrand,
      campaignIds: [...selectedCampaigns],
      totalAmount: selectedAmount,
      status: "draft",
      createdDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      splits: [{
        id: `split-${Date.now()}`,
        amount: selectedAmount,
        dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        paymentTerms: 45,
        description: "Single Invoice",
        status: "pending"
      }]
    };

    setGeneratedInvoices([...generatedInvoices, newInvoice]);
    setSelectedCampaigns([]);
  };

  const splitInvoice = (invoiceId: string) => {
    const invoice = generatedInvoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    setInvoiceSplits(invoice.splits);
    setShowSplitDialog(true);
  };

  const editInvoice = (invoiceId: string) => {
    const invoice = generatedInvoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;

    setEditingInvoice(invoice);
    setShowEditDialog(true);
  };

  const deleteInvoice = (invoiceId: string) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      setGeneratedInvoices(generatedInvoices.filter(inv => inv.id !== invoiceId));
    }
  };

  const saveEditedInvoice = () => {
    if (!editingInvoice) return;

    setGeneratedInvoices(generatedInvoices.map(inv => 
      inv.id === editingInvoice.id ? editingInvoice : inv
    ));
    setShowEditDialog(false);
    setEditingInvoice(null);
  };

  const addInvoiceSplit = () => {
    const newSplit: InvoiceSplit = {
      id: `split-${Date.now()}`,
      amount: Math.round(selectedAmount / (invoiceSplits.length + 1)),
      dueDate: new Date(Date.now() + (invoiceSplits.length + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: 45,
      description: `Split ${invoiceSplits.length + 1}`,
      status: "pending"
    };
    setInvoiceSplits([...invoiceSplits, newSplit]);
  };

  const updateInvoiceSplit = (id: string, field: string, value: any) => {
    setInvoiceSplits(invoiceSplits.map(split => 
      split.id === id ? { ...split, [field]: value } : split
    ));
  };

  const removeInvoiceSplit = (id: string) => {
    if (invoiceSplits.length > 1) {
      setInvoiceSplits(invoiceSplits.filter(split => split.id !== id));
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Invoice Management</h1>
              <p className="text-sm text-gray-600">Manage and generate invoices for campaigns</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Brand Selection & Campaign List */}
            <div className="lg:col-span-2 space-y-6">
              {/* Brand Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Receipt className="w-5 h-5" />
                    Select Brand
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map(brand => (
                        <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Campaign Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Campaigns for {selectedBrand}
                    </span>
                    <Badge variant="secondary">{brandCampaigns.length} campaigns</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">MYR {totalAmount.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Total Amount</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">MYR {selectedAmount.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Selected Amount</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{selectedCampaigns.length}</div>
                      <div className="text-sm text-gray-600">Selected Campaigns</div>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  {/* Campaign List */}
                  <div className="space-y-3">
                    {brandCampaigns.map(campaign => (
                      <div key={campaign.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <Checkbox 
                            checked={selectedCampaigns.includes(campaign.id)}
                            onCheckedChange={(checked) => handleCampaignSelect(campaign.id, checked as boolean)}
                          />
                          <div>
                            <div className="font-medium">{campaign.name}</div>
                            <div className="text-sm text-gray-600">
                              {campaign.startDate} - {campaign.endDate}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">MYR {(campaign.budget || 0).toLocaleString()}</div>
                          <Badge variant={campaign.status === "active" ? "default" : "secondary"}>
                            {campaign.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedCampaigns.length > 0 && (
                    <div className="mt-6">
                      <Button onClick={generateInvoice} className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Generate Invoice for Selected Campaigns
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Generated Invoices */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Receipt className="w-5 h-5" />
                    Generated Invoices
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {generatedInvoices
                      .filter(invoice => invoice.brand === selectedBrand)
                      .map(invoice => (
                        <div key={invoice.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-blue-600">{invoice.invoiceNumber}</div>
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => editInvoice(invoice.id)}
                                className="text-blue-600 hover:text-blue-700"
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => deleteInvoice(invoice.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="text-sm text-gray-600 mb-3">
                            <div className="flex items-center justify-between mb-1">
                              <span>Amount: MYR {invoice.totalAmount.toLocaleString()}</span>
                              <Badge variant={
                                invoice.status === "paid" ? "default" :
                                invoice.status === "sent" ? "secondary" :
                                invoice.status === "overdue" ? "destructive" : "outline"
                              } size="sm">
                                {invoice.status}
                              </Badge>
                            </div>
                            <div>Campaigns: {invoice.campaignIds.length}</div>
                            <div>Splits: {invoice.splits.length}</div>
                            <div>Due: {new Date(invoice.dueDate).toLocaleDateString()}</div>
                          </div>

                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => splitInvoice(invoice.id)}>
                              <Split className="w-3 h-3 mr-1" />
                              Split
                            </Button>
                            <Button variant="outline" size="sm">
                              <Download className="w-3 h-3 mr-1" />
                              Download
                            </Button>
                          </div>
                        </div>
                      ))}

                    {generatedInvoices.filter(invoice => invoice.brand === selectedBrand).length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Receipt className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No invoices generated yet</p>
                        <p className="text-sm">Select campaigns and generate your first invoice</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Invoice Dialog */}
      {showEditDialog && editingInvoice && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-1/2 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Edit Invoice</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowEditDialog(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex-1 overflow-auto p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Invoice Number</label>
                    <input
                      type="text"
                      value={editingInvoice.invoiceNumber}
                      onChange={(e) => setEditingInvoice({...editingInvoice, invoiceNumber: e.target.value})}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Brand</label>
                    <Select 
                      value={editingInvoice.brand} 
                      onValueChange={(value) => setEditingInvoice({...editingInvoice, brand: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map(brand => (
                          <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Total Amount (MYR)</label>
                    <input
                      type="number"
                      value={editingInvoice.totalAmount}
                      onChange={(e) => setEditingInvoice({...editingInvoice, totalAmount: parseInt(e.target.value)})}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Due Date</label>
                    <input
                      type="date"
                      value={editingInvoice.dueDate}
                      onChange={(e) => setEditingInvoice({...editingInvoice, dueDate: e.target.value})}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Status</label>
                    <Select 
                      value={editingInvoice.status} 
                      onValueChange={(value) => setEditingInvoice({...editingInvoice, status: value as any})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="sent">Sent</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={saveEditedInvoice}>
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Split Invoice Dialog */}
      {showSplitDialog && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-1/2 bg-white shadow-xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Split Invoice</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowSplitDialog(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex-1 overflow-auto p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-gray-600">
                    {invoiceSplits.length} split(s) • Total: MYR {invoiceSplits.reduce((sum, split) => sum + split.amount, 0).toLocaleString()}
                  </div>
                  <Button variant="outline" size="sm" onClick={addInvoiceSplit}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Split
                  </Button>
                </div>

                <div className="space-y-3">
                  {invoiceSplits.map((split, index) => (
                    <div key={split.id} className="border rounded-lg p-3">
                      <div className="grid grid-cols-2 gap-3 mb-3">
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
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Due Date</label>
                          <input
                            type="date"
                            value={split.dueDate}
                            onChange={(e) => updateInvoiceSplit(split.id, 'dueDate', e.target.value)}
                            className="w-full text-sm border rounded px-2 py-1"
                          />
                        </div>
                        <div className="flex items-end">
                          <div className="flex-1">
                            <label className="block text-xs text-gray-500 mb-1">Payment Terms</label>
                            <input
                              type="number"
                              value={split.paymentTerms}
                              onChange={(e) => updateInvoiceSplit(split.id, 'paymentTerms', parseInt(e.target.value))}
                              className="w-full text-sm border rounded px-2 py-1"
                            />
                          </div>
                          {invoiceSplits.length > 1 && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => removeInvoiceSplit(split.id)}
                              className="ml-2 text-red-600"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex gap-3">
                  <Button variant="outline" onClick={() => setShowSplitDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setShowSplitDialog(false)}>
                    Save Splits
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}