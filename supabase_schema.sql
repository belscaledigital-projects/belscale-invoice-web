-- ========================================================
-- SUPABASE DATABASE SCHEMA FOR NOVARAENEXUS INVOICE WEB
-- ========================================================

-- Disable triggers temporarily during setup if needed
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

DROP TABLE IF EXISTS public.activities CASCADE;
DROP TABLE IF EXISTS public.calendar_posts CASCADE;
DROP TABLE IF EXISTS public.payroll CASCADE;
DROP TABLE IF EXISTS public.staff CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.pending_expenses CASCADE;
DROP TABLE IF EXISTS public.expenses CASCADE;
DROP TABLE IF EXISTS public.proposals CASCADE;
DROP TABLE IF EXISTS public.invoices CASCADE;
DROP TABLE IF EXISTS public.items CASCADE;
DROP TABLE IF EXISTS public.clients CASCADE;
DROP TABLE IF EXISTS public.settings CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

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
    company TEXT DEFAULT '',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    tax_id TEXT DEFAULT '',
    notes TEXT DEFAULT '',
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Expenses
CREATE TABLE public.expenses (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    frequency TEXT DEFAULT 'One-off',
    payment_method TEXT DEFAULT 'Bank Transfer',
    date_paid TEXT NOT NULL,
    receipt_image TEXT DEFAULT '',
    staff_id TEXT REFERENCES public.staff(id) ON DELETE SET NULL,
    reference TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Pending Expenses
CREATE TABLE public.pending_expenses (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    frequency TEXT DEFAULT 'Monthly',
    due_date TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Payments
CREATE TABLE public.payments (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    invoice_id TEXT REFERENCES public.invoices(id) ON DELETE CASCADE,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    date TEXT NOT NULL,
    method TEXT DEFAULT 'Bank Transfer',
    reference TEXT DEFAULT '',
    proof_image TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Staff
CREATE TABLE public.staff (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    position TEXT DEFAULT '',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    salary TEXT DEFAULT '',
    join_date TEXT DEFAULT '',
    status TEXT DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. Payroll Records
CREATE TABLE public.payroll (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    staff_id TEXT REFERENCES public.staff(id) ON DELETE CASCADE,
    amount NUMERIC DEFAULT 0.0 NOT NULL,
    date TEXT NOT NULL,
    method TEXT DEFAULT 'Bank Transfer',
    reference TEXT DEFAULT '',
    proof_image TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Content Calendar Posts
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

-- 13. System Activities/Logs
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
