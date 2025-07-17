// Common utility types used across the invoice system

// Generic API Response
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
  total?: number;
}

// Sort Options
export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

// Multi-select Filter Option
export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

// Toast Notification
export interface ToastMessage {
  title: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
}

// Modal State
export interface ModalState {
  isOpen: boolean;
  data?: any;
}

// User Context (for change history)
export interface UserContext {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Export Options
export interface ExportOptions {
  format: 'pdf' | 'csv' | 'excel';
  includeDetails: boolean;
  dateRange?: {
    from: Date;
    to: Date;
  };
}

// Status Change Options
export interface StatusChangeOptions {
  allowedTransitions: Record<string, string[]>;
  requiresConfirmation: string[];
  requiresReason: string[];
}

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface TableComponentProps extends BaseComponentProps {
  data: any[];
  columns: any[];
  loading?: boolean;
  onRowClick?: (row: any) => void;
  selectedRows?: string[];
  onRowSelect?: (rowId: string) => void;
}

export interface FilterComponentProps extends BaseComponentProps {
  filters: any;
  onFiltersChange: (filters: any) => void;
  options: Record<string, FilterOption[]>;
}