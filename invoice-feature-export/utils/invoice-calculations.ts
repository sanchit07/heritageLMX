import { CustomFee } from "../types/invoice";

// Calculate custom fee amount
export const calculateFeeAmount = (
  fee: CustomFee,
  mediaCost: number,
  subtotal: number,
  beforeTotalFees: number
): number => {
  if (fee.type === 'absolute') {
    return fee.value;
  }
  
  // Percentage calculation
  switch (fee.appliesTo) {
    case 'media':
      return mediaCost * (fee.value / 100);
    case 'subtotal':
      return subtotal * (fee.value / 100);
    case 'total':
      return beforeTotalFees * (fee.value / 100);
    default:
      return 0;
  }
};

// Calculate invoice totals
export const calculateInvoiceTotals = (mediaCost: number, customFees: CustomFee[]) => {
  // Calculate fees that apply to media cost
  const mediaFees = customFees
    .filter(fee => fee.appliesTo === 'media')
    .reduce((total, fee) => total + calculateFeeAmount(fee, mediaCost, 0, 0), 0);
  
  const subtotal = mediaCost + mediaFees;
  
  // Calculate fees that apply to subtotal
  const subtotalFees = customFees
    .filter(fee => fee.appliesTo === 'subtotal')
    .reduce((total, fee) => total + calculateFeeAmount(fee, mediaCost, subtotal, 0), 0);
  
  const beforeTotalFees = subtotal + subtotalFees;
  
  // Calculate fees that apply to total
  const totalFees = customFees
    .filter(fee => fee.appliesTo === 'total')
    .reduce((total, fee) => total + calculateFeeAmount(fee, mediaCost, subtotal, beforeTotalFees), 0);
  
  const grandTotal = beforeTotalFees + totalFees;
  
  return {
    mediaCost,
    mediaFees,
    subtotal,
    subtotalFees,
    beforeTotalFees,
    totalFees,
    grandTotal
  };
};

// Distribute amount across splits evenly
export const distributeAmountEvenly = (totalAmount: number, splitCount: number) => {
  const amountPerSplit = Math.round(totalAmount / splitCount);
  const splits = new Array(splitCount).fill(amountPerSplit);
  
  // Adjust last split for remainder
  const remainder = totalAmount - (amountPerSplit * splitCount);
  if (remainder !== 0) {
    splits[splits.length - 1] += remainder;
  }
  
  return splits;
};

// Calculate split amount based on date range proportion
export const calculateProportionalSplit = (
  totalAmount: number,
  splitStartDate: Date,
  splitEndDate: Date,
  campaignStartDate: Date,
  campaignEndDate: Date
) => {
  const totalDays = Math.ceil((campaignEndDate.getTime() - campaignStartDate.getTime()) / (1000 * 60 * 60 * 24));
  const splitDays = Math.ceil((splitEndDate.getTime() - splitStartDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return Math.round((totalAmount * splitDays) / totalDays);
};

// Validate split amounts match total
export const validateSplitAmounts = (splits: { amount: number }[], totalAmount: number) => {
  const splitTotal = splits.reduce((sum, split) => sum + split.amount, 0);
  return {
    isValid: splitTotal === totalAmount,
    difference: splitTotal - totalAmount,
    splitTotal
  };
};

// Format currency amount
export const formatCurrency = (amount: number, currency: string = 'MYR') => {
  return `${currency} ${amount.toLocaleString()}`;
};

// Calculate CPM (Cost Per Mille)
export const calculateCPM = (cost: number, impressions: number): number => {
  if (impressions === 0) return 0;
  return (cost / impressions) * 1000;
};

// Calculate total campaign costs
export const calculateCampaignTotals = (campaigns: Array<{ totalCost: number; impressions?: number }>) => {
  const totalCost = campaigns.reduce((sum, campaign) => sum + campaign.totalCost, 0);
  const totalImpressions = campaigns.reduce((sum, campaign) => sum + (campaign.impressions || 0), 0);
  const averageCPM = totalImpressions > 0 ? calculateCPM(totalCost, totalImpressions) : 0;
  
  return {
    totalCost,
    totalImpressions,
    averageCPM,
    campaignCount: campaigns.length
  };
};