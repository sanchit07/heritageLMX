// Campaign Types for Invoice System
export interface Campaign {
  id: string;
  name: string;
  type: string;
  dealType?: string;
  status: string;
  brand: string;
  company: string;
  buyer: string;
  agency?: string;
  dsp?: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  impressions?: number;
  reach?: number;
  cpm?: number;
  cps?: number;
}

// Campaign Summary for Invoice Creation
export interface CampaignSummary {
  id: string;
  name: string;
  brand: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  impressions: number;
  cpm: number;
}

// Campaign Filter Options
export interface CampaignFilters {
  companyFilter: string[];
  typeFilter: string[];
  dealTypeFilter: string[];
  dspFilter: string[];
  buyerFilter: string[];
  brandFilter: string[];
  agencyFilter: string[];
  dateFilter: string;
  customDateRange: {
    from: Date | undefined;
    to: Date | undefined;
  };
}

// Visible Columns for Campaign Table
export interface VisibleColumns {
  reach: boolean;
  cpm: boolean;
  cps: boolean;
  dsp: boolean;
  buyer: boolean;
  agency: boolean;
}