import { InvoiceStatus } from "../types/invoice";

// Get color class for invoice status
export const getStatusColor = (status: InvoiceStatus): string => {
  switch (status) {
    case 'draft': 
      return 'bg-gray-100 text-gray-800';
    case 'finalised': 
      return 'bg-blue-100 text-blue-800';
    case 'sent': 
      return 'bg-yellow-100 text-yellow-800';
    case 'paid': 
      return 'bg-green-100 text-green-800';
    case 'partially_paid': 
      return 'bg-orange-100 text-orange-800';
    case 'overdue': 
      return 'bg-red-100 text-red-800';
    case 'cancelled': 
      return 'bg-red-100 text-red-800';
    case 'archived': 
      return 'bg-gray-100 text-gray-600';
    default: 
      return 'bg-gray-100 text-gray-800';
  }
};

// Format status for display
export const formatStatus = (status: InvoiceStatus): string => {
  if (status === 'partially_paid') {
    return 'Partially Paid';
  }
  return status.charAt(0).toUpperCase() + status.slice(1);
};

// Get allowed status transitions
export const getAllowedStatusTransitions = (currentStatus: InvoiceStatus): InvoiceStatus[] => {
  const transitions: Record<InvoiceStatus, InvoiceStatus[]> = {
    draft: ['finalised', 'cancelled'],
    finalised: ['sent', 'cancelled'],
    sent: ['paid', 'partially_paid', 'overdue', 'cancelled'],
    paid: ['archived'],
    partially_paid: ['paid', 'overdue', 'cancelled'],
    overdue: ['paid', 'partially_paid', 'cancelled'],
    cancelled: ['archived'],
    archived: []
  };
  
  return transitions[currentStatus] || [];
};

// Check if status transition is allowed
export const isStatusTransitionAllowed = (from: InvoiceStatus, to: InvoiceStatus): boolean => {
  const allowedTransitions = getAllowedStatusTransitions(from);
  return allowedTransitions.includes(to);
};

// Get status priority for sorting
export const getStatusPriority = (status: InvoiceStatus): number => {
  const priorities: Record<InvoiceStatus, number> = {
    overdue: 1,
    sent: 2,
    partially_paid: 3,
    finalised: 4,
    draft: 5,
    paid: 6,
    cancelled: 7,
    archived: 8
  };
  
  return priorities[status] || 9;
};

// Check if status requires immediate attention
export const isStatusUrgent = (status: InvoiceStatus): boolean => {
  return ['overdue', 'sent'].includes(status);
};

// Get status description
export const getStatusDescription = (status: InvoiceStatus): string => {
  const descriptions: Record<InvoiceStatus, string> = {
    draft: 'Invoice is being prepared and can be edited',
    finalised: 'Invoice is locked and ready to be sent',
    sent: 'Invoice has been sent to the client',
    paid: 'Payment has been received in full',
    partially_paid: 'Partial payment has been received',
    overdue: 'Payment is past the due date',
    cancelled: 'Invoice has been cancelled',
    archived: 'Invoice has been archived for record keeping'
  };
  
  return descriptions[status] || 'Unknown status';
};

// Get next logical status
export const getNextLogicalStatus = (currentStatus: InvoiceStatus): InvoiceStatus | null => {
  const nextStatus: Record<InvoiceStatus, InvoiceStatus | null> = {
    draft: 'finalised',
    finalised: 'sent',
    sent: 'paid',
    paid: 'archived',
    partially_paid: 'paid',
    overdue: 'paid',
    cancelled: 'archived',
    archived: null
  };
  
  return nextStatus[currentStatus] || null;
};

// Check if status allows editing
export const isStatusEditable = (status: InvoiceStatus): boolean => {
  return status === 'draft';
};

// Check if status allows deletion
export const isStatusDeletable = (status: InvoiceStatus): boolean => {
  return ['draft', 'cancelled'].includes(status);
};

// Group invoices by status
export const groupInvoicesByStatus = <T extends { status: InvoiceStatus }>(invoices: T[]) => {
  return invoices.reduce((groups, invoice) => {
    const status = invoice.status;
    if (!groups[status]) {
      groups[status] = [];
    }
    groups[status].push(invoice);
    return groups;
  }, {} as Record<InvoiceStatus, T[]>);
};