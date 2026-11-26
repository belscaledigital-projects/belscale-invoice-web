-- ========================================================
-- SUPABASE DATABASE SCHEMA FOR NOVARAENEXUS INVOICE WEB
-- ========================================================
-- CAUTION: DO NOT RUN DROP TABLE STATEMENTS ON AN EXISTING DATABASE!
-- Running DROP TABLE CASCADE will wipe all existing customer invoices,
-- proposals, expenses, reimbursements, and client records.
-- Use non-destructive 'CREATE TABLE IF NOT EXISTS' and 'ALTER TABLE ... ADD COLUMN IF NOT EXISTS'.
-- ========================================================

-- Disable triggers temporarily during setup if needed
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- DROP FUNCTION IF EXISTS public.handle_new_user();

-- [DESTRUCTIVE DROPS COMMENTED OUT FOR DATA SAFETY]:
-- DROP TABLE IF EXISTS public.work_logs CASCADE;
-- DROP TABLE IF EXISTS public.activities CASCADE;
-- DROP TABLE IF EXISTS public.calendar_posts CASCADE;
-- DROP TABLE IF EXISTS public.payroll CASCADE;
-- DROP TABLE IF EXISTS public.staff CASCADE;
-- DROP TABLE IF EXISTS public.payments CASCADE;
-- DROP TABLE IF EXISTS public.pending_expenses CASCADE;
-- DROP TABLE IF EXISTS public.expenses CASCADE;
-- DROP TABLE IF EXISTS public.proposals CASCADE;
-- DROP TABLE IF EXISTS public.invoices CASCADE;
-- DROP TABLE IF EXISTS public.items CASCADE;
-- DROP TABLE IF EXISTS public.clients CASCADE;
-- DROP TABLE IF EXISTS public.settings CASCADE;
-- DROP TABLE IF EXISTS public.profiles CASCADE;

-- 1. Profiles (Automatically synced with auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Settings (Core Invoice Settings)
CREATE TABLE public.settings (
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    company_name TEXT DEFAULT '',
    company_email TEXT DEFAULT '',
    company_phone TEXT DEFAULT '',
    company_address TEXT DEFAULT '',
    company_tax_id TEXT DEFAULT '',
    invoice_prefix TEXT DEFAULT 'INV-',
    next_invoice_number INTEGER DEFAULT 1001,
    proposal_prefix TEXT DEFAULT 'PROP-',
    next_proposal_number INTEGER DEFAULT 501,
    default_tax_rate NUMERIC DEFAULT 10.0,
    default_currency TEXT DEFAULT 'AED',
    email_template_invoice TEXT DEFAULT 'Dear {clientName},' || chr(10) || chr(10) || 'Please find attached invoice {invoiceNumber} for {invoiceAmount}.' || chr(10) || 'Due Date: {dueDate}' || chr(10) || chr(10) || 'Best regards,' || chr(10) || '{companyName}',
    email_template_proposal TEXT DEFAULT 'Dear {clientName},' || chr(10) || chr(10) || 'We have prepared a new proposal {proposalNumber} for your review.' || chr(10) || 'Proposed Total: {proposalAmount}' || chr(10) || 'Expiry Date: {expiryDate}' || chr(10) || chr(10) || 'Warm regards,' || chr(10) || '{companyName}',
    email_template_reminder TEXT DEFAULT 'Hi {clientName},' || chr(10) || chr(10) || 'This is a friendly reminder that invoice {invoiceNumber} for {invoiceAmount} is currently outstanding and was due on {dueDate}.' || chr(10) || chr(10) || 'Best,' || chr(10) || '{companyName}',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Clients
CREATE TABLE public.clients (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    client_name TEXT,
    service_type TEXT DEFAULT 'Website Development',
    company TEXT DEFAULT '',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    tax_id TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    package_tier TEXT DEFAULT 'None',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Inventory/Service Items
CREATE TABLE public.items (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    sku TEXT DEFAULT '',
    category TEXT DEFAULT '',
    price NUMERIC DEFAULT 0.0 NOT NULL,
    tax_rate NUMERIC DEFAULT 0.0,
    description TEXT DEFAULT '',
    unit TEXT DEFAULT 'Qty',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Invoices
CREATE TABLE public.invoices (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    number TEXT NOT NULL,
    date TEXT NOT NULL,
    due_date TEXT NOT NULL,
    currency TEXT DEFAULT 'AED',
    status TEXT NOT NULL,
    notes TEXT DEFAULT '',
    items JSONB DEFAULT '[]'::jsonb NOT NULL,
    totals JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Proposals
CREATE TABLE public.proposals (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    number TEXT NOT NULL,
    date TEXT NOT NULL,
    expiry_date TEXT NOT NULL,
    currency TEXT DEFAULT 'AED',
    status TEXT NOT NULL,
    terms TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    items JSONB DEFAULT '[]'::jsonb NOT NULL,
    totals JSONB DEFAULT '{}'::jsonb NOT NULL,
    proposal_website_url TEXT,
    client_portal_url TEXT,
    slug TEXT,
    hero_headline TEXT DEFAULT 'Turn browsers into enquiries.',
    hero_subheading TEXT DEFAULT '',
    project_objective TEXT DEFAULT '',
    scope_of_work JSONB DEFAULT '[]'::jsonb,
    why_work_with_us JSONB DEFAULT '[]'::jsonb,
    timeline_phases JSONB DEFAULT '[]'::jsonb,
    investment_breakdown JSONB DEFAULT '[]'::jsonb,
    total_fee NUMERIC DEFAULT 0,
    payment_terms JSONB DEFAULT '[]'::jsonb,
    deliverables JSONB DEFAULT '[]'::jsonb,
    next_steps JSONB DEFAULT '[]'::jsonb,
    contact_email TEXT DEFAULT 'belscaledigital@gmail.com',
    contact_phone TEXT DEFAULT '+971 54 271 3775',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6b. Client Portals
CREATE TABLE public.client_portals (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    slug TEXT UNIQUE NOT NULL,
    project_title TEXT NOT NULL,
    subtitle TEXT DEFAULT '',
    admin_password_hash TEXT DEFAULT 'nexus2026',
    overall_status TEXT DEFAULT 'Not Started',
    current_stage TEXT DEFAULT 'Onboarding & Discovery',
    day_progress TEXT DEFAULT 'Day 0 of 21 Business Days',
    kickoff_date TIMESTAMP WITH TIME ZONE,
    deliverables_list JSONB DEFAULT '[]'::jsonb NOT NULL,
    timeline_steps JSONB DEFAULT '[]'::jsonb NOT NULL,
    payments JSONB DEFAULT '[]'::jsonb NOT NULL,
    files_and_links JSONB DEFAULT '[]'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Staff
CREATE TABLE public.staff (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    position TEXT DEFAULT '',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    salary TEXT DEFAULT '',
    currency TEXT DEFAULT 'AED',
    join_date TEXT DEFAULT '',
    status TEXT DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Expenses
CREATE TABLE public.expenses (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    currency TEXT DEFAULT 'AED',
    frequency TEXT DEFAULT 'One-off',
    payment_method TEXT DEFAULT 'Bank Transfer',
    date_paid TEXT NOT NULL,
    receipt_image TEXT DEFAULT '',
    staff_id TEXT REFERENCES public.staff(id) ON DELETE SET NULL,
    reference TEXT DEFAULT '',
    category TEXT DEFAULT 'Other',
    payment_source TEXT DEFAULT 'BUSINESS_ACCOUNT',
    is_reimbursable BOOLEAN DEFAULT FALSE,
    paid_by TEXT DEFAULT '',
    reimbursement_status TEXT DEFAULT 'NOT_APPLICABLE',
    reimbursement_due_date TEXT DEFAULT '',
    reimbursed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    reimbursement_notes TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Pending Expenses
CREATE TABLE public.pending_expenses (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    currency TEXT DEFAULT 'AED',
    frequency TEXT DEFAULT 'Monthly',
    due_date TEXT NOT NULL,
    category TEXT DEFAULT 'Other',
    payment_source TEXT DEFAULT 'BUSINESS_ACCOUNT',
    is_reimbursable BOOLEAN DEFAULT FALSE,
    paid_by TEXT DEFAULT '',
    reimbursement_status TEXT DEFAULT 'NOT_APPLICABLE',
    reimbursement_due_date TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Payments
CREATE TABLE public.payments (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    invoice_id TEXT REFERENCES public.invoices(id) ON DELETE CASCADE,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    currency TEXT DEFAULT 'AED',
    date TEXT NOT NULL,
    method TEXT DEFAULT 'Bank Transfer',
    reference TEXT DEFAULT '',
    proof_image TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. Work Logs
CREATE TABLE public.work_logs (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    staff_id TEXT REFERENCES public.staff(id) ON DELETE SET NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    task_details TEXT NOT NULL,
    completion_date TEXT NOT NULL,
    task_value NUMERIC DEFAULT 0.0 NOT NULL,
    commission_rate NUMERIC DEFAULT 0.0 NOT NULL,
    commission_earned NUMERIC DEFAULT 0.0 NOT NULL,
    amount_paid NUMERIC DEFAULT 0.0 NOT NULL,
    payment_status TEXT DEFAULT 'Unpaid' NOT NULL,
    work_progress TEXT DEFAULT 'Work Assigned' NOT NULL,
    work_proof TEXT DEFAULT NULL,
    payment_method TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Payroll Records
CREATE TABLE public.payroll (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    staff_id TEXT REFERENCES public.staff(id) ON DELETE CASCADE,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    currency TEXT DEFAULT 'AED',
    date TEXT NOT NULL,
    method TEXT DEFAULT 'Bank Transfer',
    reference TEXT DEFAULT '',
    proof_image TEXT DEFAULT '',
    work_log_id TEXT REFERENCES public.work_logs(id) ON DELETE SET NULL,
    proof_uploaded_at TEXT DEFAULT NULL,
    proof_filename TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12b. Personal Reimbursements
CREATE TABLE IF NOT EXISTS public.personal_reimbursements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    currency TEXT DEFAULT 'AED',
    category TEXT DEFAULT 'OTHER',
    paid_by TEXT DEFAULT 'Raees',
    payment_source TEXT DEFAULT 'PERSONAL CARD',
    target_due_date TEXT,
    settled_date TEXT,
    status TEXT DEFAULT 'UNPAID',
    receipt_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. Content Calendar Posts
CREATE TABLE public.calendar_posts (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    platform TEXT DEFAULT 'Instagram',
    status TEXT DEFAULT 'Draft' NOT NULL,
    date TEXT NOT NULL,
    time TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 14. System Activities/Logs
CREATE TABLE public.activities (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL,
    text TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pending_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_logs ENABLE ROW LEVEL SECURITY;

-- Create Security Policies (One Policy per Table - Allowing owners to perform all operations)
CREATE POLICY "Allow individual read/write profiles" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Allow individual read/write settings" ON public.settings FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write clients" ON public.clients FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write items" ON public.items FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write invoices" ON public.invoices FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write proposals" ON public.proposals FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write expenses" ON public.expenses FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write pending_expenses" ON public.pending_expenses FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write payments" ON public.payments FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write staff" ON public.staff FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write payroll" ON public.payroll FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write calendar_posts" ON public.calendar_posts FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write activities" ON public.activities FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Allow individual read/write work_logs" ON public.work_logs FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Trigger to automatically create a profile and settings row when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'full_name', ''));

  INSERT INTO public.settings (user_id, company_name, company_email)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'full_name', '') || ' Agency', new.email);

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Migration: Add work_proof to work_logs
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS work_proof TEXT DEFAULT NULL;

-- Migration: Add assignment_type to work_logs
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS assignment_type TEXT DEFAULT 'Paid' NOT NULL;

-- Migration: Add Client Social Media Accounts table
CREATE TABLE IF NOT EXISTS public.client_social_accounts (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
    platform TEXT NOT NULL,
    handle TEXT DEFAULT '' NOT NULL,
    account_name TEXT DEFAULT '' NOT NULL,
    status TEXT DEFAULT 'Connected' NOT NULL,
    metrics_cache JSONB DEFAULT '{}'::jsonb NOT NULL,
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.client_social_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow individual read/write client_social_accounts" ON public.client_social_accounts FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Migration: Add payment_method to work_logs
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT NULL;

-- Migration: Add Centralized Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('Income', 'Expense')),
    amount NUMERIC NOT NULL,
    currency TEXT DEFAULT 'AED',
    category TEXT NOT NULL,
    payment_method TEXT,
    reference TEXT,
    related_id TEXT,
    status TEXT DEFAULT 'Completed' NOT NULL CHECK (status IN ('Completed', 'Reversed', 'Cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow individual read/write transactions" ON public.transactions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_related_id ON public.transactions(related_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date);

-- Migration: Add CRM Leads Table
CREATE TABLE IF NOT EXISTS public.leads (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    company TEXT DEFAULT '',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    whatsapp TEXT DEFAULT '',
    business_type TEXT DEFAULT '',
    service_interested TEXT DEFAULT '',
    budget TEXT DEFAULT '',
    preferred_contact TEXT DEFAULT '',
    message TEXT DEFAULT '',
    source TEXT DEFAULT 'Official Website',
    status TEXT DEFAULT 'New Website Lead',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow individual read/write leads" ON public.leads;
CREATE POLICY "Allow individual read/write leads" ON public.leads FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_leads_user_id ON public.leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_client_id ON public.leads(client_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);

-- Migration: Add Agreement Templates Table
CREATE TABLE IF NOT EXISTS public.agreement_templates (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'General',
    content TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.agreement_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow individual read/write agreement_templates" ON public.agreement_templates;
CREATE POLICY "Allow individual read/write agreement_templates" ON public.agreement_templates FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_agreement_templates_user_id ON public.agreement_templates(user_id);

-- Migration: Add Agreements Table
CREATE TABLE IF NOT EXISTS public.agreements (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    client_id TEXT REFERENCES public.clients(id) ON DELETE SET NULL,
    proposal_id TEXT REFERENCES public.proposals(id) ON DELETE SET NULL,
    template_id TEXT REFERENCES public.agreement_templates(id) ON DELETE SET NULL,
    number TEXT NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Draft',
    content TEXT NOT NULL,
    client_name TEXT DEFAULT '',
    company_name TEXT DEFAULT '',
    client_email TEXT DEFAULT '',
    start_date TEXT DEFAULT '',
    end_date TEXT DEFAULT '',
    currency TEXT DEFAULT 'AED',
    subtotal_amount NUMERIC DEFAULT 0.0,
    discount_type TEXT DEFAULT 'fixed',
    discount_value NUMERIC DEFAULT 0.0,
    discount_total NUMERIC DEFAULT 0.0,
    total_amount NUMERIC DEFAULT 0.0,
    advance_amount NUMERIC DEFAULT 0.0,
    balance_amount NUMERIC DEFAULT 0.0,
    services JSONB DEFAULT '[]'::jsonb,
    custom_variables JSONB DEFAULT '{}'::jsonb,
    signing_token TEXT UNIQUE,
    signature_data TEXT DEFAULT '',
    signer_name TEXT DEFAULT '',
    signed_at TEXT DEFAULT '',
    signed_pdf_url TEXT DEFAULT '',
    invoice_id TEXT REFERENCES public.invoices(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.agreements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow individual read/write agreements" ON public.agreements;
CREATE POLICY "Allow individual read/write agreements" ON public.agreements FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Migration: Add client signature columns to agreements table
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS client_signature TEXT DEFAULT '';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS client_signature_data TEXT DEFAULT '';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS client_signed_name TEXT DEFAULT '';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS client_signed_at TEXT DEFAULT '';

-- Migration: Add provider signature & authorization columns to agreements table
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS provider_name TEXT DEFAULT 'Novarae Nexus';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS provider_signed_name TEXT DEFAULT 'Dhamin Mudassir';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS provider_signature_data TEXT DEFAULT '';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS provider_signed_at TEXT DEFAULT '';

-- Public policies for zero-auth public client signing
DROP POLICY IF EXISTS "Allow public access for signing via token" ON public.agreements;
DROP POLICY IF EXISTS "Allow public read agreements" ON public.agreements;
DROP POLICY IF EXISTS "Allow public read access for client signing" ON public.agreements;
CREATE POLICY "Allow public read access for client signing"
ON public.agreements
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow public sign agreement" ON public.agreements;
DROP POLICY IF EXISTS "Allow public update for client e-signature" ON public.agreements;
CREATE POLICY "Allow public update for client e-signature"
ON public.agreements
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_agreements_user_id ON public.agreements(user_id);
CREATE INDEX IF NOT EXISTS idx_agreements_client_id ON public.agreements(client_id);
CREATE INDEX IF NOT EXISTS idx_agreements_signing_token ON public.agreements(signing_token);
CREATE INDEX IF NOT EXISTS idx_agreements_status ON public.agreements(status);

-- Migration: Add provider designation to agreements table
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS provider_designation TEXT DEFAULT 'Authorized Signatory';

-- Migration: Add discount and subtotal columns to agreements table
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS subtotal_amount NUMERIC DEFAULT 0.0;
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS discount_type TEXT DEFAULT 'fixed';
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS discount_value NUMERIC DEFAULT 0.0;
ALTER TABLE public.agreements ADD COLUMN IF NOT EXISTS discount_total NUMERIC DEFAULT 0.0;

-- ==============================================================================
-- TABLE: staff_signatures (Reusable Staff Signature Profiles)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.staff_signatures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  designation TEXT DEFAULT 'Authorized Signatory',
  signature_type TEXT DEFAULT 'draw',  -- 'draw' | 'image' | 'font'
  signature_data TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: allow authenticated users to manage signatures
ALTER TABLE public.staff_signatures ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated staff signature management" ON public.staff_signatures;
CREATE POLICY "Allow authenticated staff signature management" 
  ON public.staff_signatures FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read of staff signatures for client view" ON public.staff_signatures;
CREATE POLICY "Allow public read of staff signatures for client view" 
  ON public.staff_signatures FOR SELECT TO anon USING (true);

CREATE INDEX IF NOT EXISTS idx_staff_signatures_user_id ON public.staff_signatures(user_id);

-- ==============================================================================
-- TABLE: email_otp_tokens (Mandatory Email OTP Verification on User Signup)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.email_otp_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    otp_hash TEXT NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for rapid lookup by email and pruning by expiry
CREATE INDEX IF NOT EXISTS idx_email_otp_tokens_email ON public.email_otp_tokens(email);
CREATE INDEX IF NOT EXISTS idx_email_otp_tokens_expires_at ON public.email_otp_tokens(expires_at);

-- RLS: Enable row level security
ALTER TABLE public.email_otp_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service and authenticated access to email_otp_tokens" ON public.email_otp_tokens;
CREATE POLICY "Allow service and authenticated access to email_otp_tokens" 
    ON public.email_otp_tokens FOR ALL TO authenticated, anon USING (true) WITH CHECK (true);

-- Migration: Add is_email_verified to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_email_verified BOOLEAN DEFAULT FALSE NOT NULL;
