# API Endpoints for Invoice Feature

## Base URL Structure
```
/api/invoices
```

## Authentication
All endpoints require authentication via JWT token or session-based authentication.

## Core Invoice Endpoints

### 1. Get All Invoices
```http
GET /api/invoices
```

**Query Parameters:**
- `page` (integer): Page number for pagination
- `limit` (integer): Number of invoices per page (default: 20)
- `search` (string): Search term for invoice ID, buyer, brand, or creator
- `status` (string[]): Filter by status (comma-separated)
- `brand` (string[]): Filter by brand (comma-separated)
- `campaign_type` (string[]): Filter by campaign type
- `date_filter` (string): Date filter type (today, week, month, quarter, custom)
- `date_from` (string): Start date for custom date range (YYYY-MM-DD)
- `date_to` (string): End date for custom date range (YYYY-MM-DD)
- `sort_by` (string): Sort field (created_date, due_date, total_amount)
- `sort_order` (string): Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "invoices": [
      {
        "id": "INV-202406-001",
        "status": "sent",
        "buyer": "MediaCorp Ltd",
        "brand": "Toyota",
        "createdBy": "John Smith",
        "createdDate": "2024-06-01",
        "dueDate": "2024-07-01",
        "paymentTerms": "Net 30",
        "campaigns": 3,
        "totalAmount": 125000,
        "campaignType": "traditional",
        "isOverdue": false,
        "splitInvoices": ["INV-202406-001-A", "INV-202406-001-B"]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 156,
      "totalPages": 8
    },
    "filters": {
      "availableStatuses": ["draft", "finalised", "sent", "paid"],
      "availableBrands": ["Toyota", "Samsung", "Nike"],
      "availableCampaignTypes": ["traditional", "programmatic", "hybrid"]
    }
  }
}
```

### 2. Get Single Invoice
```http
GET /api/invoices/{invoiceId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "INV-202406-001",
    "status": "sent",
    "buyer": "MediaCorp Ltd",
    "brand": "Toyota",
    "createdBy": "John Smith",
    "createdDate": "2024-06-01",
    "dueDate": "2024-07-01",
    "paymentTerms": "Net 30",
    "totalAmount": 125000,
    "mediaCost": 100000,
    "campaignType": "traditional",
    "campaigns": [
      {
        "id": "CAM-001",
        "name": "Summer Campaign",
        "cost": 50000,
        "startDate": "2024-06-01",
        "endDate": "2024-08-31"
      }
    ],
    "customFees": [
      {
        "id": "fee-1",
        "name": "Platform Fee",
        "type": "percentage",
        "value": 10,
        "appliesTo": "media",
        "calculatedAmount": 10000
      }
    ],
    "fieldVisibility": {
      "showCampaignDetails": true,
      "showItemizedCosts": true,
      "showPaymentTerms": true,
      "showNotes": false
    },
    "changeHistory": []
  }
}
```

### 3. Create Invoice
```http
POST /api/invoices
```

**Request Body:**
```json
{
  "campaigns": ["CAM-001", "CAM-002"],
  "buyer": "MediaCorp Ltd",
  "brand": "Toyota",
  "paymentTerms": "Net 30",
  "dueDate": "2024-07-01",
  "customFees": [
    {
      "name": "Platform Fee",
      "type": "percentage",
      "value": 10,
      "appliesTo": "media"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "INV-202406-010",
    "status": "draft",
    "totalAmount": 125000,
    "mediaCost": 100000
  }
}
```

### 4. Update Invoice
```http
PUT /api/invoices/{invoiceId}
```

**Request Body:**
```json
{
  "paymentTerms": "Net 45",
  "dueDate": "2024-07-15",
  "customFees": [
    {
      "id": "fee-1",
      "name": "Platform Fee",
      "type": "percentage",
      "value": 12,
      "appliesTo": "media"
    }
  ]
}
```

### 5. Update Invoice Status
```http
PATCH /api/invoices/{invoiceId}/status
```

**Request Body:**
```json
{
  "status": "finalised",
  "reason": "Ready for client review"
}
```

### 6. Delete Invoice
```http
DELETE /api/invoices/{invoiceId}
```

## Split Invoice Endpoints

### 7. Create Split Invoices
```http
POST /api/invoices/{invoiceId}/split
```

**Request Body:**
```json
{
  "splitType": "monthly",
  "splits": [
    {
      "startDate": "2024-06-01",
      "endDate": "2024-06-30",
      "amount": 41667,
      "notes": "Monthly invoice for June 2024",
      "dueDate": "2024-07-30",
      "paymentTerms": "Net 30"
    },
    {
      "startDate": "2024-07-01",
      "endDate": "2024-07-31",
      "amount": 41667,
      "notes": "Monthly invoice for July 2024",
      "dueDate": "2024-08-30",
      "paymentTerms": "Net 30"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalInvoiceId": "INV-202406-001",
    "splitInvoices": [
      {
        "id": "INV-202406-001-A",
        "amount": 41667,
        "status": "draft"
      },
      {
        "id": "INV-202406-001-B",
        "amount": 41667,
        "status": "draft"
      }
    ]
  }
}
```

### 8. Get Split Invoice Details
```http
GET /api/invoices/{invoiceId}/splits
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalInvoice": {
      "id": "INV-202406-001",
      "totalAmount": 125000,
      "status": "sent"
    },
    "splitInvoices": [
      {
        "id": "INV-202406-001-A",
        "amount": 41667,
        "status": "paid",
        "startDate": "2024-06-01",
        "endDate": "2024-06-30",
        "dueDate": "2024-07-30",
        "paymentTerms": "Net 30"
      }
    ]
  }
}
```

### 9. Remove Split Invoices
```http
DELETE /api/invoices/{invoiceId}/splits
```

## Campaign Integration Endpoints

### 10. Get Available Campaigns
```http
GET /api/campaigns
```

**Query Parameters:**
- `available_for_invoice` (boolean): Only show campaigns not yet invoiced
- `company` (string[]): Filter by company
- `brand` (string[]): Filter by brand
- `type` (string[]): Filter by campaign type
- `date_from` (string): Campaign start date filter
- `date_to` (string): Campaign end date filter

### 11. Get Campaign Details for Invoice
```http
GET /api/campaigns/{campaignId}/invoice-details
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "CAM-001",
    "name": "Summer Campaign",
    "brand": "Toyota",
    "company": "MediaCorp Ltd",
    "startDate": "2024-06-01",
    "endDate": "2024-08-31",
    "totalCost": 75000,
    "impressions": 2500000,
    "cpm": 30.0,
    "isInvoiced": false,
    "existingInvoices": []
  }
}
```

## Change History Endpoints

### 12. Get Invoice Change History
```http
GET /api/invoices/{invoiceId}/history
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "ch-001",
      "timestamp": "2024-06-15T10:30:00Z",
      "user": "John Smith",
      "action": "updated",
      "field": "status",
      "oldValue": "draft",
      "newValue": "finalised",
      "description": "Invoice status changed from Draft to Finalised"
    }
  ]
}
```

### 13. Add Change History Entry
```http
POST /api/invoices/{invoiceId}/history
```

**Request Body:**
```json
{
  "action": "updated",
  "field": "custom_fee",
  "oldValue": "Platform Fee: 8%",
  "newValue": "Platform Fee: 10%",
  "description": "Updated platform fee from 8% to 10%"
}
```

## Export Endpoints

### 14. Export Invoice PDF
```http
GET /api/invoices/{invoiceId}/export/pdf
```

**Response:** Binary PDF file

### 15. Export Invoices CSV
```http
GET /api/invoices/export/csv
```

**Query Parameters:**
- Same filtering parameters as GET /api/invoices

**Response:** CSV file download

## Bulk Operations Endpoints

### 16. Bulk Status Update
```http
PATCH /api/invoices/bulk/status
```

**Request Body:**
```json
{
  "invoiceIds": ["INV-001", "INV-002", "INV-003"],
  "status": "sent",
  "reason": "Bulk send to clients"
}
```

### 17. Bulk Archive
```http
POST /api/invoices/bulk/archive
```

**Request Body:**
```json
{
  "invoiceIds": ["INV-001", "INV-002"],
  "reason": "End of fiscal year archiving"
}
```

## Error Responses

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": {
    "code": "INVOICE_NOT_FOUND",
    "message": "Invoice with ID INV-001 not found",
    "details": {}
  }
}
```

**Common Error Codes:**
- `INVOICE_NOT_FOUND`: Invoice doesn't exist
- `INVALID_STATUS_TRANSITION`: Cannot change from current status to requested status
- `SPLIT_AMOUNT_MISMATCH`: Split amounts don't equal original total
- `VALIDATION_ERROR`: Request validation failed
- `PERMISSION_DENIED`: User doesn't have permission for this operation
- `CAMPAIGN_ALREADY_INVOICED`: Campaign is already part of another invoice

## Rate Limiting

- Standard endpoints: 100 requests per minute per user
- Export endpoints: 10 requests per minute per user
- Bulk operations: 5 requests per minute per user

## Webhooks (Optional)

Configure webhooks for invoice status changes:

### Webhook Payload Example
```json
{
  "event": "invoice.status_changed",
  "timestamp": "2024-06-15T10:30:00Z",
  "data": {
    "invoiceId": "INV-202406-001",
    "oldStatus": "sent",
    "newStatus": "paid",
    "user": "John Smith"
  }
}
```

**Available Events:**
- `invoice.created`
- `invoice.updated`
- `invoice.status_changed`
- `invoice.split_created`
- `invoice.deleted`