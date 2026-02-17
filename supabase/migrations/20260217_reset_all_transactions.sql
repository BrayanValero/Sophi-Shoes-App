-- SQL Script to Reset Transactional Data in Sophi Shoes App
-- This script deletes all sales, purchases, payments, and movements.
-- It preserves Users (Profiles) and Products (Catalog).

DO $$ 
BEGIN
    -- 1. Clear Sales Data
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'sale_items') THEN
        DELETE FROM sale_items;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'sales') THEN
        DELETE FROM sales;
    END IF;

    -- 2. Clear Purchase Data
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'purchase_payments') THEN
        DELETE FROM purchase_payments;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'purchase_items') THEN
        DELETE FROM purchase_items;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'purchases') THEN
        DELETE FROM purchases;
    END IF;

    -- 3. Clear Inventory Data (Safe check)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_movements') THEN
        DELETE FROM inventory_movements;
    END IF;

    -- 4. Clear Cash & Expenses
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'expenses') THEN
        DELETE FROM expenses;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cash_registers') THEN
        DELETE FROM cash_registers;
    END IF;

    -- 5. Clear Returns
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'return_items') THEN
        DELETE FROM return_items;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'returns') THEN
        DELETE FROM returns;
    END IF;

    -- 6. Reset Stock in Variants
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'product_variants') THEN
        UPDATE product_variants SET stock = 0;
    END IF;

END $$;

-- WARNING: This action cannot be undone. Run this in the Supabase SQL Editor.
