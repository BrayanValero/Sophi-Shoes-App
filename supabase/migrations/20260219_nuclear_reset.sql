-- SQL Script: NUCLEAR RESET for Sophi Shoes App
-- This script WIPES OUT every single piece of data except for the profiles table.
-- WARNING: This resets all sequences and associations. Data will be GONE.

DO $$ 
DECLARE
    row record;
BEGIN
    -- 1. Disable all triggers temporarily for smoother truncation
    SET CONSTRAINTS ALL DEFERRED;

    -- 2. Identify and TRUNCATE all tables except profiles and spatial_ref_sys (if exists)
    -- We use CASCADE to handle foreign key dependencies automatically.
    FOR row IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
          AND tablename NOT IN ('profiles', 'spatial_ref_sys') 
    LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(row.tablename) || ' RESTART IDENTITY CASCADE';
    END LOOP;

    -- 3. Additional safety: Manual delete for cases where TRUNCATE might have specific RLS restrictions
    -- but usually TRUNCATE RESTART IDENTITY CASCADE is enough.
END $$;

-- Summary of Tables affected if they exist:
-- sales, sale_items, purchases, purchase_items, purchase_payments,
-- products, product_variants, suppliers, customers, expenses, 
-- cash_registers, returns, return_items, inventory_movements...

-- WARNING: THIS ACTION IS IRREVERSIBLE.
