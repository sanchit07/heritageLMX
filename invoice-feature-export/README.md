# Invoice Feature Export Package

This package contains a complete invoice management system with split invoice functionality, comprehensive status management, and full workflow support.

## Features Included

### Core Invoice Management
- **Invoice Listing**: Main invoice dashboard with filtering, search, and status management
- **Invoice Creation**: Multi-step campaign selection with advanced filtering
- **Invoice Summary**: Comprehensive invoice configuration with custom fees and payment terms
- **Final Invoice**: Status management, PDF preview, and change history tracking

### Split Invoice System
- **Monthly Splits**: Automatic monthly invoice generation
- **28-Day Splits**: Alternative billing cycle support
- **Custom Splits**: Manual date range splitting with individual due dates and payment terms
- **Split Navigation**: Parent-child invoice relationship management

### Advanced Features
- **Status Management**: Draft, Finalised, Sent, Paid, Partially Paid, Overdue, Cancelled, Archived
- **Custom Fees**: Percentage and absolute value fees with different application targets
- **Change History**: Complete audit trail with user tracking and timestamps
- **PDF Export**: Styled invoice preview and download simulation
- **Field Visibility**: Toggle invoice field display
- **Filtering System**: Multi-dimensional filtering with date ranges and multiple criteria

## File Structure

```
invoice-feature-export/
├── README.md                           # This file
├── pages/                              # React page components
│   ├── invoice.tsx                     # Main invoice listing page
│   ├── create-invoice.tsx              # Campaign selection for invoices
│   ├── invoice-summary.tsx             # Invoice configuration and splitting
│   ├── final-invoice.tsx               # Final invoice management
│   └── components/                     # Supporting components
│       ├── invoice-preview.tsx         # PDF-style invoice preview
│       ├── filter-panel.tsx            # Advanced filtering component
│       └── status-change-dialog.tsx    # Status change modal
├── types/                              # TypeScript interfaces
│   ├── invoice.ts                      # Core invoice types
│   ├── campaign.ts                     # Campaign data types
│   └── common.ts                       # Shared utility types
├── utils/                              # Utility functions
│   ├── date-helpers.ts                 # Date manipulation utilities
│   ├── invoice-calculations.ts         # Fee and total calculations
│   ├── status-helpers.ts               # Status management utilities
│   └── mock-data.ts                    # Sample data for testing
├── styles/                             # CSS and styling
│   ├── invoice.css                     # Invoice-specific styles
│   └── print.css                       # Print/PDF specific styles
└── integration/                        # Integration guides
    ├── database-schema.md              # Required database tables
    ├── api-endpoints.md                # Backend API requirements
    └── dependencies.md                 # Required packages and imports
```

## Quick Integration Guide

### 1. Dependencies Required
```json
{
  "dependencies": {
    "react": "^18.0.0",
    "typescript": "^5.0.0",
    "date-fns": "^3.0.0",
    "lucide-react": "^0.400.0",
    "wouter": "^3.0.0",
    "@tanstack/react-query": "^5.0.0"
  }
}
```

### 2. UI Components Required
- Button, Input, Select, Label, Separator
- Popover, Calendar, Textarea
- Dialog, DropdownMenu, Toast
- Tabs, Badge, Progress

### 3. Core Types
```typescript
interface Invoice {
  id: string;
  buyer: string;
  brand: string;
  campaignType: string;
  totalAmount: number;
  status: InvoiceStatus;
  createdDate: string;
  dueDate: string;
  paymentTerms: string;
  splitInvoices?: InvoiceSplit[];
  changeHistory: ChangeHistoryEntry[];
}

interface InvoiceSplit {
  id: string;
  invoiceId: string;
  startDate: Date;
  endDate: Date;
  amount: number;
  notes: string;
  dueDate: Date;
  paymentTerms: string;
}

type InvoiceStatus = 'draft' | 'finalised' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled' | 'archived';
```

### 4. Navigation Routes
```typescript
// Required routes in your router
/invoice                    // Main invoice listing
/invoice/create            // Campaign selection
/invoice/summary           // Invoice configuration
/invoice/final             // Final invoice management
```

### 5. State Management
The system uses React hooks for state management:
- `useState` for local component state
- `useToast` for notifications
- `useLocation` from wouter for navigation

### 6. Styling
- Uses Tailwind CSS for styling
- LMX red color theme (`bg-red-600`, `text-red-600`)
- Responsive design with mobile-first approach
- Print-friendly styles for PDF generation

## Key Features

### Split Invoice Workflow
1. **Create Invoice**: Select campaigns and configure basic settings
2. **Invoice Summary**: Add custom fees, set payment terms
3. **Split Invoice**: Choose monthly, 28-day, or custom splitting
4. **Configure Splits**: Set individual due dates and payment terms for each split
5. **Finalize**: Generate final invoices with PDF export capability

### Status Management
- **Automatic Overdue Detection**: Invoices automatically become overdue when past due date
- **Status Transitions**: Proper workflow with valid status changes
- **Change History**: Complete audit trail of all modifications
- **Bulk Operations**: Multiple invoice status changes

### Advanced Filtering
- **Multi-Select Filters**: Status, brand, campaign type, company
- **Date Range Filtering**: Today, week, month, quarter, custom range
- **Search Functionality**: Across invoice ID, buyer, brand, creator
- **Real-time Updates**: Instant filtering without page refresh

### Split Invoice Features
- **Parent-Child Relationships**: Clear visual hierarchy
- **Collapse/Expand**: Organize complex invoice structures
- **Individual Management**: Each split has its own status and due date
- **Automatic Calculations**: Even distribution with remainder handling

## Customization Points

### 1. Branding
- Update color scheme in Tailwind classes
- Modify logo and company information in invoice preview
- Customize invoice ID format and numbering

### 2. Business Logic
- Modify fee calculation methods
- Adjust status workflow rules
- Customize split generation algorithms

### 3. Data Integration
- Replace mock data with API calls
- Integrate with your campaign management system
- Connect to payment processing systems

### 4. Workflow Customization
- Add approval workflows
- Integrate with accounting systems
- Add email notification triggers

## Technical Notes

### Performance Considerations
- Uses React.memo for expensive components
- Implements virtual scrolling for large invoice lists
- Debounced search to prevent excessive API calls
- Optimized re-renders with proper dependency arrays

### Accessibility
- ARIA labels for screen readers
- Keyboard navigation support
- High contrast color ratios
- Focus management in modals

### Browser Support
- Modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- Mobile responsive design
- Print-friendly layouts
- PDF export compatibility

## Support and Maintenance

### Common Customizations
1. **Adding New Status Types**: Update InvoiceStatus type and status color mappings
2. **Custom Fee Types**: Extend CustomFee interface and calculation logic
3. **Additional Split Types**: Add new split generation functions
4. **Enhanced Filtering**: Extend filter state and logic

### Testing Recommendations
- Unit tests for calculation functions
- Integration tests for split invoice workflow
- E2E tests for complete invoice creation process
- Visual regression tests for PDF output

This package provides a production-ready invoice management system that can be easily integrated into existing applications with minimal modifications.