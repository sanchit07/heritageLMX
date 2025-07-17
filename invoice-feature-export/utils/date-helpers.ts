import { addDays, addMonths, startOfMonth, endOfMonth, isAfter, format } from "date-fns";
import { PaymentTerms } from "../types/invoice";

// Format date as MMM DD, YYYY
export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
};

// Calculate due date based on payment terms
export const calculateDueDate = (createdDate: string, paymentTerms: PaymentTerms) => {
  const created = new Date(createdDate);
  switch (paymentTerms) {
    case "Due on Receipt":
      return created;
    case "Net 15":
      return addDays(created, 15);
    case "Net 30":
      return addDays(created, 30);
    case "Net 45":
      return addDays(created, 45);
    case "Net 60":
      return addDays(created, 60);
    default:
      return addDays(created, 30);
  }
};

// Check if invoice is overdue
export const isInvoiceOverdue = (invoice: { status: string; dueDate: string }) => {
  if (invoice.status === "paid" || invoice.status === "cancelled" || 
      invoice.status === "archived" || invoice.status === "draft") {
    return false;
  }
  const dueDate = new Date(invoice.dueDate);
  const today = new Date();
  return isAfter(today, dueDate);
};

// Generate monthly date ranges between two dates
export const generateMonthlyRanges = (startDate: Date, endDate: Date) => {
  const ranges = [];
  let currentDate = startOfMonth(startDate);
  
  while (currentDate <= endDate) {
    const monthEnd = endOfMonth(currentDate);
    const periodEnd = monthEnd > endDate ? endDate : monthEnd;
    
    ranges.push({
      start: currentDate,
      end: periodEnd,
      label: format(currentDate, "MMMM yyyy")
    });
    
    currentDate = addMonths(currentDate, 1);
    currentDate = startOfMonth(currentDate);
  }
  
  return ranges;
};

// Generate 28-day ranges between two dates
export const generate28DayRanges = (startDate: Date, endDate: Date) => {
  const ranges = [];
  let currentDate = new Date(startDate);
  let cycleNumber = 1;
  
  while (currentDate <= endDate) {
    const cycleEnd = addDays(currentDate, 27); // 28 days total (0-27)
    const periodEnd = cycleEnd > endDate ? endDate : cycleEnd;
    
    ranges.push({
      start: currentDate,
      end: periodEnd,
      label: `28-Day Cycle ${cycleNumber}`
    });
    
    currentDate = addDays(currentDate, 28);
    cycleNumber++;
  }
  
  return ranges;
};

// Get date filter ranges
export const getDateFilterRange = (filter: string, customRange?: { from: Date | undefined; to: Date | undefined }) => {
  const today = new Date();
  
  switch (filter) {
    case "today":
      return { from: today, to: today };
    case "week":
      return { from: addDays(today, -7), to: today };
    case "month":
      return { from: addDays(today, -30), to: today };
    case "quarter":
      return { from: addDays(today, -90), to: today };
    case "custom":
      return customRange || { from: undefined, to: undefined };
    default:
      return { from: undefined, to: undefined };
  }
};

// Check if date is within range
export const isDateInRange = (date: string, range: { from: Date | undefined; to: Date | undefined }) => {
  if (!range.from || !range.to) return true;
  
  const checkDate = new Date(date);
  return checkDate >= range.from && checkDate <= range.to;
};