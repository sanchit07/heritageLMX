import { Invoice, Campaign, ChangeHistoryEntry } from "../types";
import { addDays, subDays } from "date-fns";

// Mock invoice data for testing
export const mockInvoices: Invoice[] = [
  {
    id: "INV-202406-001",
    status: "sent",
    buyer: "MediaCorp Ltd",
    brand: "Toyota",
    createdBy: "John Smith",
    createdDate: "2024-06-01",
    dueDate: "2024-07-01",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 125000,
    campaignType: "traditional"
  },
  {
    id: "INV-202406-002",
    status: "paid",
    buyer: "Digital Solutions",
    brand: "Samsung",
    createdBy: "Sarah Johnson",
    createdDate: "2024-06-05",
    dueDate: "2024-06-20",
    paymentTerms: "Net 15",
    campaigns: 2,
    totalAmount: 89000,
    campaignType: "programmatic"
  },
  {
    id: "INV-202406-003",
    status: "overdue",
    buyer: "Global Brands Inc",
    brand: "Nike",
    createdBy: "Mike Chen",
    createdDate: "2024-05-15",
    dueDate: "2024-06-14",
    paymentTerms: "Net 30",
    campaigns: 4,
    totalAmount: 156000,
    campaignType: "hybrid"
  },
  {
    id: "INV-202406-004",
    status: "draft",
    buyer: "TechStart Media",
    brand: "Apple",
    createdBy: "Lisa Wong",
    createdDate: "2024-06-10",
    dueDate: "2024-07-10",
    paymentTerms: "Net 30",
    campaigns: 1,
    totalAmount: 45000,
    campaignType: "traditional"
  },
  {
    id: "INV-202406-005",
    status: "partially_paid",
    buyer: "Creative Agency",
    brand: "Coca-Cola",
    createdBy: "David Lee",
    createdDate: "2024-06-08",
    dueDate: "2024-07-08",
    paymentTerms: "Net 30",
    campaigns: 5,
    totalAmount: 198000,
    campaignType: "hybrid"
  },
  // Split invoice examples
  {
    id: "INV-202406-001-A",
    status: "paid",
    buyer: "MediaCorp Ltd",
    brand: "Toyota",
    createdBy: "John Smith",
    createdDate: "2024-06-01",
    dueDate: "2024-06-30",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 41667,
    campaignType: "traditional",
    originalId: "INV-202406-001",
    isSplit: true
  },
  {
    id: "INV-202406-001-B",
    status: "sent",
    buyer: "MediaCorp Ltd",
    brand: "Toyota",
    createdBy: "John Smith",
    createdDate: "2024-06-01",
    dueDate: "2024-07-31",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 41667,
    campaignType: "traditional",
    originalId: "INV-202406-001",
    isSplit: true
  },
  {
    id: "INV-202406-001-C",
    status: "draft",
    buyer: "MediaCorp Ltd",
    brand: "Toyota",
    createdBy: "John Smith",
    createdDate: "2024-06-01",
    dueDate: "2024-08-31",
    paymentTerms: "Net 30",
    campaigns: 3,
    totalAmount: 41666,
    campaignType: "traditional",
    originalId: "INV-202406-001",
    isSplit: true
  }
];

// Update original invoice to have split references
mockInvoices[0].splitInvoices = ["INV-202406-001-A", "INV-202406-001-B", "INV-202406-001-C"];

// Mock campaign data for invoice creation
export const mockCampaigns: Campaign[] = [
  {
    id: "CAM-001",
    name: "Summer Brand Awareness",
    type: "Brand Awareness",
    dealType: "Programmatic Guaranteed",
    status: "Active",
    brand: "Toyota",
    company: "MediaCorp Ltd",
    buyer: "John Smith",
    agency: "Creative Solutions",
    dsp: "The Trade Desk",
    startDate: "2024-06-01",
    endDate: "2024-08-31",
    totalCost: 75000,
    impressions: 2500000,
    reach: 850000,
    cpm: 30.0,
    cps: 0.088
  },
  {
    id: "CAM-002",
    name: "Product Launch Campaign",
    type: "Product Launch",
    dealType: "Direct Deal",
    status: "Active",
    brand: "Samsung",
    company: "Digital Solutions",
    buyer: "Sarah Johnson",
    agency: "Media Plus",
    startDate: "2024-06-15",
    endDate: "2024-07-15",
    totalCost: 45000,
    impressions: 1200000,
    reach: 420000,
    cpm: 37.5,
    cps: 0.107
  },
  {
    id: "CAM-003",
    name: "Holiday Promotion",
    type: "Promotional",
    dealType: "Programmatic Open Exchange",
    status: "Scheduled",
    brand: "Nike",
    company: "Global Brands Inc",
    buyer: "Mike Chen",
    dsp: "DV360",
    startDate: "2024-07-01",
    endDate: "2024-09-30",
    totalCost: 120000,
    impressions: 4000000,
    reach: 1200000,
    cpm: 30.0,
    cps: 0.1
  },
  {
    id: "CAM-004",
    name: "Brand Awareness Q3",
    type: "Brand Awareness",
    dealType: "Direct Deal",
    status: "Active",
    brand: "Apple",
    company: "TechStart Media",
    buyer: "Lisa Wong",
    startDate: "2024-07-01",
    endDate: "2024-09-30",
    totalCost: 95000,
    impressions: 2800000,
    reach: 950000,
    cpm: 33.9,
    cps: 0.1
  },
  {
    id: "CAM-005",
    name: "Back to School Campaign",
    type: "Seasonal",
    dealType: "Programmatic Guaranteed",
    status: "Scheduled",
    brand: "Coca-Cola",
    company: "Creative Agency",
    buyer: "David Lee",
    agency: "Brand Builders",
    dsp: "Amazon DSP",
    startDate: "2024-08-01",
    endDate: "2024-09-15",
    totalCost: 85000,
    impressions: 2200000,
    reach: 750000,
    cpm: 38.6,
    cps: 0.113
  },
  {
    id: "CAM-006",
    name: "Winter Collection Preview",
    type: "Product Launch",
    dealType: "Direct Deal",
    status: "Draft",
    brand: "Nike",
    company: "Global Brands Inc",
    buyer: "Mike Chen",
    startDate: "2024-10-01",
    endDate: "2024-11-30",
    totalCost: 110000,
    impressions: 3500000,
    reach: 1100000,
    cpm: 31.4,
    cps: 0.1
  }
];

// Mock change history data
export const mockChangeHistory: ChangeHistoryEntry[] = [
  {
    id: "ch-001",
    timestamp: new Date(subDays(new Date(), 2)).toISOString(),
    user: "John Smith",
    action: "created",
    field: "invoice",
    oldValue: "",
    newValue: "Created",
    description: "Invoice created from campaigns CAM-002, CAM-004, CAM-006"
  },
  {
    id: "ch-002",
    timestamp: new Date(subDays(new Date(), 1)).toISOString(),
    user: "Sarah Johnson",
    action: "updated",
    field: "custom_fee",
    oldValue: "Platform Fee: 8%",
    newValue: "Platform Fee: 10%",
    description: "Updated platform fee from 8% to 10%"
  },
  {
    id: "ch-003",
    timestamp: new Date().toISOString(),
    user: "Mike Chen",
    action: "status_changed",
    field: "status",
    oldValue: "Draft",
    newValue: "Finalised",
    description: "Invoice status changed from Draft to Finalised"
  }
];

// Helper function to generate mock invoices with different statuses
export const generateMockInvoices = (count: number = 50): Invoice[] => {
  const statuses: Invoice['status'][] = ['draft', 'finalised', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled', 'archived'];
  const brands = ['Toyota', 'Samsung', 'Nike', 'Apple', 'Coca-Cola', 'Microsoft', 'Google', 'Amazon'];
  const buyers = ['MediaCorp Ltd', 'Digital Solutions', 'Global Brands Inc', 'TechStart Media', 'Creative Agency'];
  const creators = ['John Smith', 'Sarah Johnson', 'Mike Chen', 'Lisa Wong', 'David Lee'];
  const campaignTypes: Invoice['campaignType'][] = ['traditional', 'programmatic', 'hybrid'];
  
  return Array.from({ length: count }, (_, index) => ({
    id: `INV-202406-${String(index + 1).padStart(3, '0')}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    buyer: buyers[Math.floor(Math.random() * buyers.length)],
    brand: brands[Math.floor(Math.random() * brands.length)],
    createdBy: creators[Math.floor(Math.random() * creators.length)],
    createdDate: subDays(new Date(), Math.floor(Math.random() * 30)).toISOString().split('T')[0],
    dueDate: addDays(new Date(), Math.floor(Math.random() * 60)).toISOString().split('T')[0],
    paymentTerms: ['Net 15', 'Net 30', 'Net 45', 'Net 60', 'Due on Receipt'][Math.floor(Math.random() * 5)] as Invoice['paymentTerms'],
    campaigns: Math.floor(Math.random() * 5) + 1,
    totalAmount: Math.floor(Math.random() * 200000) + 10000,
    campaignType: campaignTypes[Math.floor(Math.random() * campaignTypes.length)]
  }));
};