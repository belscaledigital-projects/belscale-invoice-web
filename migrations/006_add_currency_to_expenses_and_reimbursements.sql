-- Migration: 006_add_currency_to_expenses_and_reimbursements.sql
-- Description: Adds currency column to expenses, pending_expenses, payroll, staff, personal_reimbursements, payments, and transactions tables, defaulting to 'AED'.

-- 1. Add currency to public.expenses
ALTER TABLE public.expenses
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';

-- 2. Add currency to public.pending_expenses
ALTER TABLE public.pending_expenses
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';

-- 3. Add currency to public.staff
ALTER TABLE public.staff
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';

-- 4. Add currency to public.payroll
ALTER TABLE public.payroll
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';

-- 5. Add currency to public.payments
ALTER TABLE public.payments
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';

-- 6. Add currency to public.transactions
ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';

-- 7. Add currency to public.personal_reimbursements if table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'personal_reimbursements') THEN
        ALTER TABLE public.personal_reimbursements ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'AED';
    END IF;
END $$;
