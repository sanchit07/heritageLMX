// Core Invoice Types
export interface Invoice {
  id: string;
  status: InvoiceStatus;
  buyer: string;
  brand: string;
  createdBy: string;
  createdDate: string;
  dueDate: string;
  paymentTerms: PaymentTerms;
  campaigns: number;
  totalAmount: number;
  campaignType: CampaignType;
  originalId?: string;
  isSplit?: boolean;
  splitInvoices?: string[];
  changeHistory?: ChangeHistoryEntry[];
}

export type InvoiceStatus = 
  | "draft" 
  | "finalised" 
  | "sent" 
  | "paid" 
  | "partially_paid" 
  | "overdue" 
  | "cancelled" 
  | "archived";

export type PaymentTerms = 
  | "Net 15" 
  | "Net 30" 
  | "Net 45" 
  | "Net 60" 
  | "Due on Receipt";

export type CampaignType = 
  | "traditional" 
  | "programmatic" 
  | "hybrid";

// Split Invoice Types
export interface InvoiceSplit {
  id: string;
  invoiceId: string;
  startDate: Date;
  endDate: Date;
  amount: number;
  notes: string;
  dueDate: Date;
  paymentTerms: string;
}

// Custom Fee Types
export interface CustomFee {
  id: string;
  name: string;
  type: 'percentage' | 'absolute';
  value: number;
  appliesTo: 'media' | 'subtotal' | 'total';
}

// Change History Types
export interface ChangeHistoryEntry {
  id: string;
  timestamp: string;
  user: string;
  action: 'created' | 'updated' | 'deleted' | 'status_changed';
  field: string;
  oldValue: string;
  newValue: string;
  description: string;
}

// Invoice Data for Final Invoice Page
export interface InvoiceData {
  id: string;
  status: InvoiceStatus;
  buyer: string;
  brand: string;
  createdBy: string;
  createdDate: string;
  dueDate: string;
  paymentTerms: PaymentTerms;
  totalAmount: number;
  mediaCost: number;
  customFees: CustomFee[];
  campaigns: Campaign[];
  fieldVisibility: FieldVisibility;
  changeHistory: ChangeHistoryEntry[];
}

export interface FieldVisibility {
  showCampaignDetails: boolean;
  showItemizedCosts: boolean;
  showPaymentTerms: boolean;
  showNotes: boolean;
}

// Child Invoice for Split Functionality
export interface ChildInvoice {
  id: string;
  status: InvoiceStatus;
  amount: number;
  dueDate: string;
  paymentTerms: PaymentTerms;
  period: string;
}

// Filter Types
export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export interface InvoiceFilters {
  searchTerm: string;
  statusFilter: string[];
  brandFilter: string[];
  campaignTypeFilter: string[];
  dateFilter: string;
  customDateRange: DateRange;
}