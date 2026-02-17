-- 1. Create a backup of critical data if needed (optional, user discretion)
-- This script is DESTRUCTIVE to existing payment relationships that don't fit the new model.

-- 2. Ensure Schema Integrity for the New Logic (Re-apply if needed)
-- Make purchase_id optional in purchase_payments
ALTER TABLE public.purchase_payments ALTER COLUMN purchase_id DROP NOT NULL;

-- Ensure supplier_id exists and is linked
ALTER TABLE public.purchase_payments 
ADD COLUMN IF NOT EXISTS supplier_id UUID REFERENCES public.suppliers(id) ON DELETE CASCADE;

-- 3. Data Cleanup & Migration

-- A. Link existing orphan payments to suppliers if possible (best effort)
UPDATE public.purchase_payments pp
SET supplier_id = p.supplier_id
FROM public.purchases p
WHERE pp.purchase_id = p.id 
  AND pp.supplier_id IS NULL;

-- B. Remove payments that cannot be linked to a supplier (orphaned bad data)
DELETE FROM public.purchase_payments 
WHERE supplier_id IS NULL;

-- C. Reset 'paid_amount' and 'status' in purchases table
-- Since we are moving to a Global Ledger, individual purchase status is less relevant relevant for calculation, 
-- but we keep it for legacy UI compatibility or visual reference.
-- However, strict debt calculation is now: sum(purchases) - sum(payments).
-- We can set all historical "paid_amount" to 0 to force a clean slate if desired, 
-- OR strictly recalculate it. 
-- For the "Simplification" requested, we will leave the columns but trust the Ledger Query.

-- 4. Verify Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_purchase_payments_supplier ON public.purchase_payments(supplier_id);
CREATE INDEX IF NOT EXISTS idx_purchases_supplier ON public.purchases(supplier_id);
