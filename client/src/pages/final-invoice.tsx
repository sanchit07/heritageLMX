import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Download, Eye, EyeOff, FileText, ChevronDown, ChevronRight, Clock, User, Edit3 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sidebar } from "@/components/sidebar";
import { format } from "date-fns";
import { Link } from "wouter";

interface ChangeHistoryEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  field: string;
  oldValue: string;
  newValue: string;
  description: string;
}

interface InvoiceData {
  invoiceId: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'finalised' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'archived';
  campaigns: {
    id: string;
    name: string;
    brand: string;
    period: string;
    mediaCost: number;
    impressions: number;
    cpm: number;
  }[];
  customFees: {
    name: string;
    amount: number;
    appliesTo: string;
  }[];
  totals: {
    mediaCost: number;
    subtotal: number;
    grandTotal: number;
  };
  clientInfo: {
    name: string;
    address: string;
    email: string;
    phone: string;
  };
  mediaOwner: {
    name: string;
    logo: string;
    address: string;
    email: string;
    phone: string;
  };
  changeHistory: ChangeHistoryEntry[];
}

// Mock invoice data
const mockInvoiceData: InvoiceData = {
  invoiceId: "INV-202406-001",
  issueDate: "2025-06-17",
  dueDate: "2025-07-17",
  status: "draft",
  campaigns: [
    {
      id: "CAM-002",
      name: "Tech Product Launch",
      brand: "Samsung",
      period: "May 15, 2025 - Jul 15, 2025",
      mediaCost: 280000,
      impressions: 22764227,
      cpm: 12.3
    },
    {
      id: "CAM-004", 
      name: "Spring Automotive Show",
      brand: "Toyota",
      period: "Mar 01, 2025 - May 31, 2025",
      mediaCost: 320000,
      impressions: 21768707,
      cpm: 14.7
    },
    {
      id: "CAM-006",
      name: "Gaming Console Launch", 
      brand: "Sony",
      period: "Apr 01, 2025 - Jun 30, 2025",
      mediaCost: 195000,
      impressions: 14130435,
      cpm: 13.8
    }
  ],
  customFees: [
    {
      name: "Platform Fee (10%)",
      amount: 79500,
      appliesTo: "Media Cost"
    },
    {
      name: "GST (6%)",
      amount: 50370,
      appliesTo: "Subtotal"
    }
  ],
  totals: {
    mediaCost: 795000,
    subtotal: 874500,
    grandTotal: 924870
  },
  clientInfo: {
    name: "Samsung Electronics",
    address: "Samsung Hub, 3 Church Street, #01-01, Singapore 049483",
    email: "billing@samsung.com.sg",
    phone: "+65 6622 3456"
  },
  mediaOwner: {
    name: "MediaWorks Asia",
    logo: "/api/placeholder/120/40",
    address: "Tower 1, Marina Bay Financial Centre, 8 Marina Boulevard, #12-01, Singapore 018981",
    email: "invoices@mediaworks.asia",
    phone: "+65 6789 1234"
  },
  changeHistory: [
    {
      id: "ch-001",
      timestamp: "2025-06-17T14:30:00.000Z",
      user: "MediaWorks Admin",
      action: "created",
      field: "invoice",
      oldValue: "",
      newValue: "INV-202406-001",
      description: "Invoice created with 3 campaigns totaling MYR 924,870"
    },
    {
      id: "ch-002",
      timestamp: "2025-06-17T14:32:15.000Z",
      user: "John Smith",
      action: "updated",
      field: "platform_fee",
      oldValue: "8%",
      newValue: "10%",
      description: "Updated Platform Fee from 8% to 10%"
    },
    {
      id: "ch-003",
      timestamp: "2025-06-17T14:35:42.000Z",
      user: "Sarah Chen",
      action: "updated",
      field: "gst_rate",
      oldValue: "7%",
      newValue: "6%",
      description: "Updated GST rate from 7% to 6%"
    },
    {
      id: "ch-004",
      timestamp: "2025-06-17T15:10:30.000Z",
      user: "MediaWorks Admin",
      action: "updated",
      field: "status",
      oldValue: "draft",
      newValue: "finalised",
      description: "Invoice status changed from Draft to Finalised"
    },
    {
      id: "ch-005",
      timestamp: "2025-06-17T15:12:18.000Z",
      user: "MediaWorks Admin",
      action: "updated",
      field: "status",
      oldValue: "finalised",
      newValue: "draft",
      description: "Invoice status reverted from Finalised to Draft for corrections"
    },
    {
      id: "ch-006",
      timestamp: "2025-06-17T15:45:22.000Z",
      user: "John Smith",
      action: "added",
      field: "custom_fee",
      oldValue: "",
      newValue: "Content Management Fee: MYR 15,000",
      description: "Added Content Management Fee of MYR 15,000"
    },
    {
      id: "ch-007",
      timestamp: "2025-06-17T16:20:05.000Z",
      user: "Sarah Chen",
      action: "updated",
      field: "due_date",
      oldValue: "Jul 10, 2025",
      newValue: "Jul 17, 2025",
      description: "Extended due date from Jul 10, 2025 to Jul 17, 2025"
    }
  ]
};

export default function FinalInvoicePage() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(mockInvoiceData);
  const [showPreview, setShowPreview] = useState(false);
  const [showChangeHistory, setShowChangeHistory] = useState(false);
  
  // Mock split data - in real app this would come from route params or state
  const [childInvoices, setChildInvoices] = useState([
    {
      id: "INV-202406-001-A",
      period: "Mar 01, 2025 - Mar 31, 2025",
      amount: 185394,
      status: "draft" as InvoiceData['status'],
      notes: "Monthly invoice for March 2025"
    },
    {
      id: "INV-202406-001-B", 
      period: "Apr 01, 2025 - Apr 30, 2025",
      amount: 185394,
      status: "draft" as InvoiceData['status'],
      notes: "Monthly invoice for April 2025"
    },
    {
      id: "INV-202406-001-C",
      period: "May 01, 2025 - May 31, 2025", 
      amount: 185394,
      status: "draft" as InvoiceData['status'],
      notes: "Monthly invoice for May 2025"
    },
    {
      id: "INV-202406-001-D",
      period: "Jun 01, 2025 - Jun 30, 2025",
      amount: 185394,
      status: "finalised" as InvoiceData['status'],
      notes: "Monthly invoice for June 2025"
    },
    {
      id: "INV-202406-001-E",
      period: "Jul 01, 2025 - Jul 15, 2025",
      amount: 185394,
      status: "sent" as InvoiceData['status'],
      notes: "Monthly invoice for July 2025"
    }
  ]);
  
  // Field visibility toggles
  const [fieldVisibility, setFieldVisibility] = useState({
    logo: true,
    impressions: true,
    cpm: true,
    campaignPeriod: true,
    clientAddress: true,
    clientContact: true,
    mediaOwnerContact: true,
    itemCodes: true,
    detailedBreakdown: true
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'finalised': return 'bg-blue-100 text-blue-800';
      case 'sent': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'partially_paid': return 'bg-orange-100 text-orange-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'archived': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "MMM dd, yyyy");
  };

  const formatStatus = (status: string) => {
    if (status === 'partially_paid') {
      return 'Partially Paid';
    }
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Helper function to add change history entry
  const addChangeHistoryEntry = (action: string, field: string, oldValue: string, newValue: string, description: string) => {
    const newEntry: ChangeHistoryEntry = {
      id: `ch-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: "Current User", // In real app, this would come from auth context
      action,
      field,
      oldValue,
      newValue,
      description
    };

    setInvoiceData(prev => ({
      ...prev,
      changeHistory: [newEntry, ...prev.changeHistory]
    }));
  };

  const updateInvoiceStatus = (status: InvoiceData['status']) => {
    const oldStatus = invoiceData.status;
    if (oldStatus !== status) {
      setInvoiceData(prev => ({ ...prev, status }));
      addChangeHistoryEntry(
        'updated',
        'status',
        oldStatus.charAt(0).toUpperCase() + oldStatus.slice(1),
        status.charAt(0).toUpperCase() + status.slice(1),
        `Invoice status changed from ${oldStatus.charAt(0).toUpperCase() + oldStatus.slice(1)} to ${status.charAt(0).toUpperCase() + status.slice(1)}`
      );
    }
  };

  const updateChildInvoiceStatus = (childId: string, status: InvoiceData['status']) => {
    const child = childInvoices.find(c => c.id === childId);
    if (child && child.status !== status) {
      const oldStatus = child.status;
      setChildInvoices(prev => prev.map(child => 
        child.id === childId ? { ...child, status } : child
      ));
      addChangeHistoryEntry(
        'updated',
        'split_invoice_status',
        `${childId}: ${oldStatus.charAt(0).toUpperCase() + oldStatus.slice(1)}`,
        `${childId}: ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        `Split invoice ${childId} status changed from ${oldStatus.charAt(0).toUpperCase() + oldStatus.slice(1)} to ${status.charAt(0).toUpperCase() + status.slice(1)}`
      );
    }
  };

  const toggleFieldVisibility = (field: keyof typeof fieldVisibility) => {
    setFieldVisibility(prev => ({ ...prev, [field]: !prev[field] }));
    addChangeHistoryEntry(
      'updated',
      'field_visibility',
      fieldVisibility[field] ? 'Visible' : 'Hidden',
      !fieldVisibility[field] ? 'Visible' : 'Hidden',
      `${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} field visibility ${!fieldVisibility[field] ? 'enabled' : 'disabled'}`
    );
  };

  // Function to simulate custom fee changes for demonstration
  const updateCustomFee = (index: number, newAmount: number) => {
    const fee = invoiceData.customFees[index];
    if (fee && fee.amount !== newAmount) {
      const oldAmount = fee.amount;
      setInvoiceData(prev => ({
        ...prev,
        customFees: prev.customFees.map((f, i) => i === index ? { ...f, amount: newAmount } : f),
        totals: {
          ...prev.totals,
          // Recalculate totals based on the fee change
          subtotal: prev.totals.mediaCost + (newAmount - oldAmount),
          grandTotal: prev.totals.mediaCost + (newAmount - oldAmount) + prev.customFees.filter((_, i) => i !== index).reduce((sum, f) => sum + f.amount, 0)
        }
      }));
      addChangeHistoryEntry(
        'updated',
        'custom_fee',
        `MYR ${oldAmount.toLocaleString()}`,
        `MYR ${newAmount.toLocaleString()}`,
        `Updated ${fee.name} from MYR ${oldAmount.toLocaleString()} to MYR ${newAmount.toLocaleString()}`
      );
    }
  };

  const downloadPDF = () => {
    // Simulate PDF download
    const element = document.createElement('a');
    const content = `Invoice ${invoiceData.invoiceId} - ${invoiceData.clientInfo.name}`;
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${invoiceData.invoiceId}_${invoiceData.clientInfo.name.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const InvoicePreview = () => (
    <div className="bg-white shadow-lg rounded-lg p-8 max-w-4xl mx-auto" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          {fieldVisibility.logo && (
            <div className="mb-4">
              <div className="w-32 h-12 bg-red-600 rounded flex items-center justify-center text-white font-bold text-lg">
                MW
              </div>
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{invoiceData.mediaOwner.name}</h1>
            <p className="text-sm text-gray-600 mt-1">{invoiceData.mediaOwner.address}</p>
            {fieldVisibility.mediaOwnerContact && (
              <div className="text-sm text-gray-600 mt-1">
                <p>Email: {invoiceData.mediaOwner.email}</p>
                <p>Phone: {invoiceData.mediaOwner.phone}</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="text-right">
          <h2 className="text-3xl font-bold text-red-600 mb-2">INVOICE</h2>
          <div className="text-sm space-y-1">
            <p><span className="font-medium">Invoice #:</span> {invoiceData.invoiceId}</p>
            <p><span className="font-medium">Issue Date:</span> {formatDate(invoiceData.issueDate)}</p>
            <p><span className="font-medium">Due Date:</span> {formatDate(invoiceData.dueDate)}</p>
            <div className="mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoiceData.status)}`}>
                {formatStatus(invoiceData.status)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Bill To:</h3>
        <div className="bg-gray-50 p-4 rounded">
          <p className="font-medium text-gray-900">{invoiceData.clientInfo.name}</p>
          {fieldVisibility.clientAddress && (
            <p className="text-sm text-gray-600 mt-1">{invoiceData.clientInfo.address}</p>
          )}
          {fieldVisibility.clientContact && (
            <div className="text-sm text-gray-600 mt-2">
              <p>Email: {invoiceData.clientInfo.email}</p>
              <p>Phone: {invoiceData.clientInfo.phone}</p>
            </div>
          )}
        </div>
      </div>

      {/* Campaign Details Table */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Details</h3>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campaign</th>
                {fieldVisibility.campaignPeriod && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                )}
                {fieldVisibility.impressions && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Impressions</th>
                )}
                {fieldVisibility.cpm && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">CPM</th>
                )}
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoiceData.campaigns.map((campaign, index) => (
                <tr key={campaign.id}>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{campaign.name}</p>
                      <p className="text-sm text-gray-500">{campaign.id} • {campaign.brand}</p>
                    </div>
                  </td>
                  {fieldVisibility.campaignPeriod && (
                    <td className="px-4 py-3 text-sm text-gray-900">{campaign.period}</td>
                  )}
                  {fieldVisibility.impressions && (
                    <td className="px-4 py-3 text-sm text-gray-900">{campaign.impressions.toLocaleString()}</td>
                  )}
                  {fieldVisibility.cpm && (
                    <td className="px-4 py-3 text-sm text-gray-900">MYR {campaign.cpm.toFixed(2)}</td>
                  )}
                  <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                    MYR {campaign.mediaCost.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="flex justify-end">
        <div className="w-80">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Invoice Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Media Cost ({invoiceData.campaigns.length} campaigns)</span>
                <span className="text-sm font-medium">MYR {invoiceData.totals.mediaCost.toLocaleString()}</span>
              </div>
              
              {fieldVisibility.detailedBreakdown && invoiceData.customFees.map(fee => (
                <div key={fee.name} className="flex justify-between">
                  <span className="text-sm text-gray-600">{fee.name}</span>
                  <span className="text-sm font-medium">MYR {fee.amount.toLocaleString()}</span>
                </div>
              ))}
              
              <Separator />
              
              <div className="flex justify-between">
                <span className="text-lg font-bold text-gray-900">Total Amount</span>
                <span className="text-lg font-bold text-red-600">MYR {invoiceData.totals.grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
        <p>Thank you for your business!</p>
        <p className="mt-1">This invoice was generated on {formatDate(new Date().toISOString())}</p>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Final Invoice</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(invoiceData.status)}`}>
              {formatStatus(invoiceData.status)}
            </span>
          </div>
          <Link href="/invoice/summary">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Summary
            </Button>
          </Link>
        </div>

        {/* Separator */}
        <div className="border-b border-gray-200"></div>

        {/* Controls */}
        <div className="bg-white px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {/* Status Dropdown */}
              <div className="flex items-center gap-3">
                <Label className="text-sm font-medium">Invoice Status:</Label>
                <Select value={invoiceData.status} onValueChange={updateInvoiceStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="finalised">Finalised</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="partially_paid">Partially Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Preview Toggle */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Preview Options
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setShowPreview(!showPreview)}>
                    {showPreview ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                    {showPreview ? 'Hide Preview' : 'Show Original Invoice'}
                  </DropdownMenuItem>
                  {childInvoices.length > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      {childInvoices.map((child) => (
                        <DropdownMenuItem key={child.id} onClick={() => {
                          // Show preview for specific split invoice
                          setShowPreview(true);
                          // In a real implementation, you would set which invoice to preview
                          alert(`Showing preview for ${child.id}`);
                        }}>
                          <FileText className="w-4 h-4 mr-2" />
                          Preview {child.id}
                        </DropdownMenuItem>
                      ))}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Download PDF */}
            <Button 
              onClick={downloadPDF}
              className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {/* Field Visibility Controls */}
            <div className="bg-white rounded-lg border border-gray-200 mb-6">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Invoice Display Options</h2>
                <p className="text-sm text-gray-600 mt-1">Toggle which fields to show or hide in the invoice</p>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-3 gap-6">
                  {Object.entries(fieldVisibility).map(([field, visible]) => (
                    <div key={field} className="flex items-center justify-between">
                      <Label className="text-sm font-medium capitalize">
                        {field.replace(/([A-Z])/g, ' $1').trim()}
                      </Label>
                      <Switch
                        checked={visible}
                        onCheckedChange={() => toggleFieldVisibility(field as keyof typeof fieldVisibility)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Invoice Preview */}
            {showPreview && (
              <div className="bg-gray-100 p-6 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Invoice Preview</h2>
                  <div className="text-sm text-gray-600">
                    Preview shows how the PDF will look
                  </div>
                </div>
                <InvoicePreview />
              </div>
            )}

            {/* Split Invoices Management */}
            {childInvoices.length > 0 && !showPreview && (
              <div className="bg-white rounded-lg border border-gray-200 mb-6">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Split Invoices</h2>
                  <p className="text-sm text-gray-600 mt-1">This invoice has been split into {childInvoices.length} split invoices</p>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    {childInvoices.map((child) => (
                      <div key={child.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="text-sm font-medium text-red-600">{child.id}</div>
                              <div className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">Split Invoice</div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(child.status)}`}>
                                {child.status.charAt(0).toUpperCase() + child.status.slice(1)}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 mb-1">{child.period}</div>
                            <div className="text-xs text-gray-500">{child.notes}</div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="text-sm font-medium text-gray-900">MYR {child.amount.toLocaleString()}</div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Select value={child.status} onValueChange={(status: InvoiceData['status']) => updateChildInvoiceStatus(child.id, status)}>
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="finalised">Finalised</SelectItem>
                                  <SelectItem value="sent">Sent</SelectItem>
                                  <SelectItem value="paid">Paid</SelectItem>
                                  <SelectItem value="partially_paid">Partially Paid</SelectItem>
                                  <SelectItem value="overdue">Overdue</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                  <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                              </Select>
                              
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  // Simulate PDF download for split invoice
                                  const element = document.createElement('a');
                                  const content = `Split Invoice ${child.id} - ${invoiceData.clientInfo.name}`;
                                  const file = new Blob([content], { type: 'text/plain' });
                                  element.href = URL.createObjectURL(file);
                                  element.download = `${child.id}_${invoiceData.clientInfo.name.replace(/\s+/g, '_')}.pdf`;
                                  document.body.appendChild(element);
                                  element.click();
                                  document.body.removeChild(element);
                                }}
                                className="flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                PDF
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-800 font-medium">Original Invoice Total:</span>
                      <span className="text-blue-900 font-bold">MYR {invoiceData.totals.grandTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-1">
                      <span className="text-blue-700">Split Invoices Total:</span>
                      <span className="text-blue-800 font-medium">MYR {childInvoices.reduce((total, child) => total + child.amount, 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Invoice Summary */}
            {!showPreview && (
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Invoice Details</h2>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Invoice ID</Label>
                      <p className="text-lg font-semibold text-red-600 mt-1">{invoiceData.invoiceId}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Client</Label>
                      <p className="text-lg font-semibold text-gray-900 mt-1">{invoiceData.clientInfo.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Issue Date</Label>
                      <p className="text-sm text-gray-900 mt-1">{formatDate(invoiceData.issueDate)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Due Date</Label>
                      <p className="text-sm text-gray-900 mt-1">{formatDate(invoiceData.dueDate)}</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Campaigns Summary */}
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Campaigns Included</Label>
                    <div className="mt-3 space-y-2">
                      {invoiceData.campaigns.map(campaign => (
                        <div key={campaign.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">{campaign.name}</p>
                            <p className="text-sm text-gray-600">{campaign.brand} • {campaign.period}</p>
                          </div>
                          <p className="font-semibold text-gray-900">MYR {campaign.mediaCost.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Demo: Editable Custom Fees */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Edit3 className="w-4 h-4 text-yellow-600" />
                      <h3 className="text-sm font-semibold text-yellow-800">Demo: Edit Custom Fees</h3>
                      <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                        Changes tracked in history
                      </span>
                    </div>
                    <div className="space-y-3">
                      {invoiceData.customFees.map((fee, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded border">
                          <span className="text-sm text-gray-700">{fee.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">MYR</span>
                            <input
                              type="number"
                              value={fee.amount}
                              onChange={(e) => updateCustomFee(index, parseInt(e.target.value) || 0)}
                              className="w-24 px-2 py-1 text-sm border rounded text-right"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-gray-900">Total Amount</span>
                    <span className="text-2xl font-bold text-red-600">MYR {invoiceData.totals.grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Change History Section */}
            {!showPreview && (
              <div className="bg-white rounded-lg border border-gray-200">
                <div 
                  className="px-6 py-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setShowChangeHistory(!showChangeHistory)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Edit3 className="w-5 h-5 text-gray-600" />
                      <h2 className="text-lg font-semibold text-gray-900">Change History</h2>
                      <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {invoiceData.changeHistory.length} changes
                      </span>
                    </div>
                    {showChangeHistory ? (
                      <ChevronDown className="w-5 h-5 text-gray-600" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                </div>
                
                {showChangeHistory && (
                  <div className="p-6">
                    <div className="space-y-4">
                      {invoiceData.changeHistory
                        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                        .map((change, index) => (
                        <div key={change.id} className="flex gap-4 pb-4 border-b border-gray-100 last:border-b-0">
                          <div className="flex-shrink-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              change.action === 'created' ? 'bg-green-100' :
                              change.action === 'updated' ? 'bg-blue-100' :
                              change.action === 'added' ? 'bg-purple-100' :
                              'bg-gray-100'
                            }`}>
                              {change.action === 'created' ? (
                                <FileText className={`w-4 h-4 ${
                                  change.action === 'created' ? 'text-green-600' : 'text-gray-600'
                                }`} />
                              ) : change.action === 'updated' ? (
                                <Edit3 className="w-4 h-4 text-blue-600" />
                              ) : change.action === 'added' ? (
                                <FileText className="w-4 h-4 text-purple-600" />
                              ) : (
                                <Edit3 className="w-4 h-4 text-gray-600" />
                              )}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  {change.description}
                                </p>
                                {change.oldValue && change.newValue && change.oldValue !== change.newValue && (
                                  <div className="mt-2 flex items-center gap-2 text-xs">
                                    <span className="bg-red-50 text-red-700 px-2 py-1 rounded border">
                                      {change.oldValue}
                                    </span>
                                    <span className="text-gray-400">→</span>
                                    <span className="bg-green-50 text-green-700 px-2 py-1 rounded border">
                                      {change.newValue}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                <span>{change.user}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{format(new Date(change.timestamp), "MMM dd, yyyy 'at' h:mm a")}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {invoiceData.changeHistory.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Edit3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">No changes recorded yet</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}