-- SQL Script: HARD RESET for Sophi Shoes App
-- This script deletes ALL data except for Profiles (Users).
-- Use this to start from a completely clean slate with catalog and transactions.

DO $$ 
BEGIN
    -- 1. Clear Transactional Details (Deep nested first)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'sale_items') THEN
        DELETE FROM sale_items;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'purchase_items') THEN
        DELETE FROM purchase_items;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'purchase_payments') THEN
        DELETE FROM purchase_payments;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'return_items') THEN
        DELETE FROM return_items;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_movements') THEN
        DELETE FROM inventory_movements;
    END IF;

    -- 2. Clear Main Transactions
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'returns') THEN
        DELETE FROM returns;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'sales') THEN
        DELETE FROM sales;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'purchases') THEN
        DELETE FROM purchases;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'expenses') THEN
        DELETE FROM expenses;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cash_registers') THEN
        DELETE FROM cash_registers;
    END IF;

    -- 3. Clear Catalog (Except Profiles)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'product_variants') THEN
        DELETE FROM product_variants;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'products') THEN
        DELETE FROM products;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'suppliers') THEN
        DELETE FROM suppliers;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'customers') THEN
        DELETE FROM customers;
    END IF;

    -- NOTE: 'profiles' table is NOT touched.
END $$;

-- WARNING: This action cannot be undone. Run this in the Supabase SQL Editor.
