-- Migration: 005_add_expense_reimbursement_fields.sql
-- Description: Adds personal out-of-pocket payment and business reimbursement tracking fields to public.expenses and public.pending_expenses.

-- 1. Add fields to public.expenses
ALTER TABLE public.expenses
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Other',
ADD COLUMN IF NOT EXISTS payment_source TEXT DEFAULT 'BUSINESS_ACCOUNT',
ADD COLUMN IF NOT EXISTS is_reimbursable BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS paid_by TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS reimbursement_status TEXT DEFAULT 'NOT_APPLICABLE',
ADD COLUMN IF NOT EXISTS reimbursement_due_date TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS reimbursed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
ADD COLUMN IF NOT EXISTS reimbursement_notes TEXT DEFAULT '';

-- 2. Add fields to public.pending_expenses (for upcoming or scheduled out-of-pocket claims)
ALTER TABLE public.pending_expenses
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Other',
ADD COLUMN IF NOT EXISTS payment_source TEXT DEFAULT 'BUSINESS_ACCOUNT',
ADD COLUMN IF NOT EXISTS is_reimbursable BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS paid_by TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS reimbursement_status TEXT DEFAULT 'NOT_APPLICABLE',
ADD COLUMN IF NOT EXISTS reimbursement_due_date TEXT DEFAULT '';

-- 3. Create index for fast reimbursement queries
CREATE INDEX IF NOT EXISTS idx_expenses_reimbursement_status ON public.expenses(reimbursement_status);
CREATE INDEX IF NOT EXISTS idx_expenses_paid_by ON public.expenses(paid_by);
