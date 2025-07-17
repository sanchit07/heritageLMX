# Database Schema for Invoice Feature

## Required Tables

### 1. Invoices Table
```sql
CREATE TABLE invoices (
  id VARCHAR(50) PRIMARY KEY,
  status VARCHAR(20) NOT NULL CHECK (status IN ('draft', 'finalised', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled', 'archived')),
  buyer VARCHAR(255) NOT NULL,
  brand VARCHAR(255) NOT NULL,
  created_by VARCHAR(255) NOT NULL,
  created_date DATE NOT NULL,
  due_date DATE NOT NULL,
  payment_terms VARCHAR(20) NOT NULL CHECK (payment_terms IN ('Net 15', 'Net 30', 'Net 45', 'Net 60', 'Due on Receipt')),
  campaigns_count INTEGER NOT NULL DEFAULT 0,
  total_amount DECIMAL(12,2) NOT NULL,
  media_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
  campaign_type VARCHAR(20) NOT NULL CHECK (campaign_type IN ('traditional', 'programmatic', 'hybrid')),
  original_id VARCHAR(50) NULL REFERENCES invoices(id),
  is_split BOOLEAN DEFAULT FALSE,
  field_visibility JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_buyer ON invoices(buyer);
CREATE INDEX idx_invoices_brand ON invoices(brand);
CREATE INDEX idx_invoices_created_date ON invoices(created_date);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);
CREATE INDEX idx_invoices_original_id ON invoices(original_id);
```

### 2. Invoice Splits Table
```sql
CREATE TABLE invoice_splits (
  id VARCHAR(50) PRIMARY KEY,
  original_invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  split_invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  notes TEXT,
  due_date DATE NOT NULL,
  payment_terms VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(original_invoice_id, split_invoice_id)
);

-- Indexes
CREATE INDEX idx_invoice_splits_original ON invoice_splits(original_invoice_id);
CREATE INDEX idx_invoice_splits_split ON invoice_splits(split_invoice_id);
```

### 3. Custom Fees Table
```sql
CREATE TABLE custom_fees (
  id VARCHAR(50) PRIMARY KEY,
  invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('percentage', 'absolute')),
  value DECIMAL(10,4) NOT NULL,
  applies_to VARCHAR(20) NOT NULL CHECK (applies_to IN ('media', 'subtotal', 'total')),
  calculated_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_custom_fees_invoice ON custom_fees(invoice_id);
```

### 4. Invoice Campaigns Table (Junction)
```sql
CREATE TABLE invoice_campaigns (
  id SERIAL PRIMARY KEY,
  invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  campaign_id VARCHAR(50) NOT NULL,
  campaign_name VARCHAR(255) NOT NULL,
  campaign_cost DECIMAL(12,2) NOT NULL,
  campaign_impressions BIGINT,
  campaign_start_date DATE,
  campaign_end_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(invoice_id, campaign_id)
);

-- Indexes
CREATE INDEX idx_invoice_campaigns_invoice ON invoice_campaigns(invoice_id);
CREATE INDEX idx_invoice_campaigns_campaign ON invoice_campaigns(campaign_id);
```

### 5. Change History Table
```sql
CREATE TABLE invoice_change_history (
  id VARCHAR(50) PRIMARY KEY,
  invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id VARCHAR(50) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  action VARCHAR(50) NOT NULL,
  field VARCHAR(100) NOT NULL,
  old_value TEXT,
  new_value TEXT,
  description TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_change_history_invoice ON invoice_change_history(invoice_id);
CREATE INDEX idx_change_history_timestamp ON invoice_change_history(timestamp);
CREATE INDEX idx_change_history_user ON invoice_change_history(user_id);
```

## Database Triggers

### 1. Update Timestamp Trigger
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_invoices_updated_at 
  BEFORE UPDATE ON invoices 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 2. Automatic Overdue Status Trigger
```sql
CREATE OR REPLACE FUNCTION check_overdue_invoices()
RETURNS TRIGGER AS $$
BEGIN
  -- Automatically set status to overdue if past due date
  IF NEW.due_date < CURRENT_DATE 
     AND NEW.status IN ('sent', 'finalised') 
     AND OLD.status != 'overdue' THEN
    NEW.status = 'overdue';
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER auto_overdue_status
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION check_overdue_invoices();
```

## Views for Common Queries

### 1. Invoice Summary View
```sql
CREATE VIEW invoice_summary AS
SELECT 
  i.id,
  i.status,
  i.buyer,
  i.brand,
  i.created_by,
  i.created_date,
  i.due_date,
  i.payment_terms,
  i.total_amount,
  i.campaign_type,
  i.is_split,
  i.original_id,
  COUNT(ic.campaign_id) as campaigns_count,
  SUM(ic.campaign_cost) as calculated_media_cost,
  COUNT(cf.id) as custom_fees_count,
  COALESCE(SUM(cf.calculated_amount), 0) as total_fees,
  CASE 
    WHEN i.due_date < CURRENT_DATE AND i.status IN ('sent', 'finalised') 
    THEN true 
    ELSE false 
  END as is_overdue
FROM invoices i
LEFT JOIN invoice_campaigns ic ON i.id = ic.invoice_id
LEFT JOIN custom_fees cf ON i.id = cf.invoice_id
GROUP BY i.id, i.status, i.buyer, i.brand, i.created_by, 
         i.created_date, i.due_date, i.payment_terms, 
         i.total_amount, i.campaign_type, i.is_split, i.original_id;
```

### 2. Split Invoice Relationships View
```sql
CREATE VIEW split_invoice_relationships AS
SELECT 
  i.id as original_invoice_id,
  i.buyer,
  i.brand,
  i.total_amount as original_amount,
  si.id as split_invoice_id,
  si.total_amount as split_amount,
  si.status as split_status,
  splits.start_date,
  splits.end_date,
  splits.notes,
  splits.due_date as split_due_date
FROM invoices i
JOIN invoice_splits splits ON i.id = splits.original_invoice_id
JOIN invoices si ON splits.split_invoice_id = si.id
WHERE i.is_split = false
ORDER BY i.id, splits.start_date;
```

## Data Migrations

### Migration Script Example
```sql
-- Migration: Add invoice splitting support
BEGIN;

-- Add columns for split functionality
ALTER TABLE invoices 
ADD COLUMN original_id VARCHAR(50) REFERENCES invoices(id),
ADD COLUMN is_split BOOLEAN DEFAULT FALSE;

-- Create invoice_splits table
CREATE TABLE invoice_splits (
  id VARCHAR(50) PRIMARY KEY,
  original_invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  split_invoice_id VARCHAR(50) NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  notes TEXT,
  due_date DATE NOT NULL,
  payment_terms VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes
CREATE INDEX idx_invoices_original_id ON invoices(original_id);
CREATE INDEX idx_invoice_splits_original ON invoice_splits(original_invoice_id);

COMMIT;
```

## Backup and Maintenance

### Regular Maintenance Queries
```sql
-- Clean up old archived invoices (older than 7 years)
DELETE FROM invoices 
WHERE status = 'archived' 
AND created_date < CURRENT_DATE - INTERVAL '7 years';

-- Update overdue invoices
UPDATE invoices 
SET status = 'overdue' 
WHERE status IN ('sent', 'finalised') 
AND due_date < CURRENT_DATE;

-- Recalculate custom fee amounts
UPDATE custom_fees cf
SET calculated_amount = (
  CASE 
    WHEN cf.type = 'absolute' THEN cf.value
    WHEN cf.type = 'percentage' AND cf.applies_to = 'media' THEN 
      (SELECT media_cost * (cf.value / 100) FROM invoices WHERE id = cf.invoice_id)
    -- Add other calculation logic as needed
  END
);
```

## Performance Considerations

1. **Partitioning**: Consider partitioning invoices table by year for large datasets
2. **Archiving**: Move old invoices to archive tables to maintain performance
3. **Indexing**: Monitor query patterns and add composite indexes as needed
4. **Caching**: Implement application-level caching for frequently accessed invoice summaries

## Security Considerations

1. **Row Level Security**: Implement RLS to ensure users can only access their organization's invoices
2. **Audit Trail**: All changes should be logged to change_history table
3. **Soft Deletes**: Consider implementing soft deletes instead of hard deletes
4. **Data Encryption**: Encrypt sensitive financial data at rest