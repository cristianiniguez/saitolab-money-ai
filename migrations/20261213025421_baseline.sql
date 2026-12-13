-- Baseline schema snapshot — generated from the live database, not replayable
-- against an existing database (bare ADD CONSTRAINT / CREATE POLICY).
-- Use for fresh installs. Regenerate after every schema change:
--   npx @insforge/cli db export --format sql --no-data --include-functions \
--     --include-sequences --output /tmp/opencode/schema.json

-- Database Export
-- Generated on: 2026-12-13T02:53:59.284Z
-- Format: SQL
-- Include Data: false
-- Row Limit: 1000 rows per table

-- Table: accounts
CREATE TABLE IF NOT EXISTS accounts (id uuid NOT NULL DEFAULT gen_random_uuid(), name text NOT NULL, type text NOT NULL, user_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), slug text NOT NULL DEFAULT ''::text, currency_id uuid, initial_amount numeric NOT NULL DEFAULT 0);

-- Indexes for table: accounts
CREATE UNIQUE INDEX accounts_user_id_slug_key ON public.accounts USING btree (user_id, slug);

-- Foreign key constraints for table: accounts
ALTER TABLE accounts ADD CONSTRAINT accounts_currency_id_fkey FOREIGN KEY (currency_id) REFERENCES currencies (id);
ALTER TABLE accounts ADD CONSTRAINT accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE;

-- RLS enabled for table: accounts
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: accounts
CREATE POLICY "users can manage own accounts" ON accounts FOR ALL TO public USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));

-- Table: categories
CREATE TABLE IF NOT EXISTS categories (id uuid NOT NULL DEFAULT gen_random_uuid(), name text NOT NULL, user_id uuid NOT NULL, created_at timestamptz DEFAULT now(), slug text NOT NULL DEFAULT ''::text);

-- Indexes for table: categories
CREATE UNIQUE INDEX categories_user_id_slug_key ON public.categories USING btree (user_id, slug);

-- Foreign key constraints for table: categories
ALTER TABLE categories ADD CONSTRAINT categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE;

-- RLS enabled for table: categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: categories
CREATE POLICY owner_delete ON categories FOR DELETE TO public USING ((auth.uid() = user_id));
CREATE POLICY owner_insert ON categories FOR INSERT TO public WITH CHECK ((auth.uid() = user_id));
CREATE POLICY owner_select ON categories FOR SELECT TO public USING ((auth.uid() = user_id));
CREATE POLICY owner_update ON categories FOR UPDATE TO public USING ((auth.uid() = user_id));

-- Table: contacts
CREATE TABLE IF NOT EXISTS contacts (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid NOT NULL, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), slug text NOT NULL);

-- Indexes for table: contacts
CREATE UNIQUE INDEX contacts_user_id_slug_key ON public.contacts USING btree (user_id, slug);
CREATE INDEX idx_contacts_user_id ON public.contacts USING btree (user_id);

-- Foreign key constraints for table: contacts
ALTER TABLE contacts ADD CONSTRAINT contacts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id);

-- RLS enabled for table: contacts
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: contacts
CREATE POLICY contacts_delete_own ON contacts FOR DELETE TO public USING ((auth.uid() = user_id));
CREATE POLICY contacts_insert_own ON contacts FOR INSERT TO public WITH CHECK ((auth.uid() = user_id));
CREATE POLICY contacts_select_own ON contacts FOR SELECT TO public USING ((auth.uid() = user_id));
CREATE POLICY contacts_update_own ON contacts FOR UPDATE TO public USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));

-- Table: currencies
CREATE TABLE IF NOT EXISTS currencies (id uuid NOT NULL DEFAULT gen_random_uuid(), slug text NOT NULL, name text NOT NULL, symbol text NOT NULL, type text NOT NULL, rate_usd numeric NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());

-- Indexes for table: currencies
CREATE UNIQUE INDEX currencies_slug_key ON public.currencies USING btree (slug);

-- RLS enabled for table: currencies
ALTER TABLE currencies ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: currencies
CREATE POLICY "public read" ON currencies FOR SELECT TO public USING (true);

-- Table: loans
CREATE TABLE IF NOT EXISTS loans (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid NOT NULL, contact_id uuid NOT NULL, direction text NOT NULL, amount numeric NOT NULL, description text NOT NULL DEFAULT ''::text, created_at timestamptz NOT NULL DEFAULT now(), account_id uuid, date date NOT NULL DEFAULT CURRENT_DATE);

-- Indexes for table: loans
CREATE INDEX idx_loans_account_id ON public.loans USING btree (account_id);
CREATE INDEX idx_loans_contact_id ON public.loans USING btree (contact_id);
CREATE INDEX idx_loans_user_id ON public.loans USING btree (user_id);

-- Foreign key constraints for table: loans
ALTER TABLE loans ADD CONSTRAINT loans_account_id_fkey FOREIGN KEY (account_id) REFERENCES accounts (id);
ALTER TABLE loans ADD CONSTRAINT loans_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES contacts (id);
ALTER TABLE loans ADD CONSTRAINT loans_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id);

-- RLS enabled for table: loans
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: loans
CREATE POLICY loans_delete_own ON loans FOR DELETE TO public USING ((auth.uid() = user_id));
CREATE POLICY loans_insert_own ON loans FOR INSERT TO public WITH CHECK (((auth.uid() = user_id) AND (EXISTS ( SELECT 1
   FROM contacts
  WHERE ((contacts.id = loans.contact_id) AND (contacts.user_id = auth.uid())))) AND ((account_id IS NULL) OR (EXISTS ( SELECT 1
   FROM accounts
  WHERE ((accounts.id = loans.account_id) AND (accounts.user_id = auth.uid())))))));
CREATE POLICY loans_select_own ON loans FOR SELECT TO public USING ((auth.uid() = user_id));
CREATE POLICY loans_update_own ON loans FOR UPDATE TO public USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));

-- Table: transactions
CREATE TABLE IF NOT EXISTS transactions (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id text NOT NULL, account_id uuid NOT NULL, category_id uuid, name text NOT NULL, date date NOT NULL, amount numeric NOT NULL, type text NOT NULL, created_at timestamptz DEFAULT now());

-- Foreign key constraints for table: transactions
ALTER TABLE transactions ADD CONSTRAINT transactions_account_id_fkey FOREIGN KEY (account_id) REFERENCES accounts (id);
ALTER TABLE transactions ADD CONSTRAINT transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES categories (id);

-- RLS enabled for table: transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: transactions
CREATE POLICY txn_delete_own ON transactions FOR DELETE TO public USING ((user_id = (auth.uid())::text));
CREATE POLICY txn_insert_own ON transactions FOR INSERT TO public WITH CHECK ((user_id = (auth.uid())::text));
CREATE POLICY txn_select_own ON transactions FOR SELECT TO public USING ((user_id = (auth.uid())::text));
CREATE POLICY txn_update_own ON transactions FOR UPDATE TO public USING ((user_id = (auth.uid())::text)) WITH CHECK ((user_id = (auth.uid())::text));

-- Table: transfers
CREATE TABLE IF NOT EXISTS transfers (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid NOT NULL, from_account_id uuid NOT NULL, to_account_id uuid NOT NULL, amount numeric NOT NULL, to_amount numeric NOT NULL, name text NOT NULL DEFAULT ''::text, date date NOT NULL DEFAULT CURRENT_DATE, created_at timestamptz NOT NULL DEFAULT now());

-- Indexes for table: transfers
CREATE INDEX idx_transfers_from_account_id ON public.transfers USING btree (from_account_id);
CREATE INDEX idx_transfers_to_account_id ON public.transfers USING btree (to_account_id);
CREATE INDEX idx_transfers_user_id ON public.transfers USING btree (user_id);

-- Foreign key constraints for table: transfers
ALTER TABLE transfers ADD CONSTRAINT transfers_from_account_id_fkey FOREIGN KEY (from_account_id) REFERENCES accounts (id);
ALTER TABLE transfers ADD CONSTRAINT transfers_to_account_id_fkey FOREIGN KEY (to_account_id) REFERENCES accounts (id);
ALTER TABLE transfers ADD CONSTRAINT transfers_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id);

-- RLS enabled for table: transfers
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: transfers
CREATE POLICY transfers_delete_own ON transfers FOR DELETE TO public USING ((auth.uid() = user_id));
CREATE POLICY transfers_insert_own ON transfers FOR INSERT TO public WITH CHECK (((auth.uid() = user_id) AND (EXISTS ( SELECT 1
   FROM accounts
  WHERE ((accounts.id = transfers.from_account_id) AND (accounts.user_id = auth.uid())))) AND (EXISTS ( SELECT 1
   FROM accounts
  WHERE ((accounts.id = transfers.to_account_id) AND (accounts.user_id = auth.uid()))))));
CREATE POLICY transfers_select_own ON transfers FOR SELECT TO public USING ((auth.uid() = user_id));
CREATE POLICY transfers_update_own ON transfers FOR UPDATE TO public USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));

-- Table: user_settings
CREATE TABLE IF NOT EXISTS user_settings (user_id uuid NOT NULL, main_currency_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());

-- Indexes for table: user_settings
CREATE UNIQUE INDEX user_settings_user_id_key ON public.user_settings USING btree (user_id);

-- Foreign key constraints for table: user_settings
ALTER TABLE user_settings ADD CONSTRAINT user_settings_main_currency_id_fkey FOREIGN KEY (main_currency_id) REFERENCES currencies (id);
ALTER TABLE user_settings ADD CONSTRAINT user_settings_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id);

-- RLS enabled for table: user_settings
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: user_settings
CREATE POLICY user_settings_insert ON user_settings FOR INSERT TO public WITH CHECK ((auth.uid() = user_id));
CREATE POLICY user_settings_select ON user_settings FOR SELECT TO public USING ((auth.uid() = user_id));
CREATE POLICY user_settings_update ON user_settings FOR UPDATE TO public USING ((auth.uid() = user_id));

-- Functions and Procedures
-- Function: sync_currencies
CREATE OR REPLACE FUNCTION public.sync_currencies(currencies_data jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  INSERT INTO currencies (slug, name, symbol, type, rate_usd, updated_at)
  SELECT
    (c->>'slug')::text,
    (c->>'name')::text,
    (c->>'symbol')::text,
    (c->>'type')::text,
    (c->>'rate_usd')::numeric,
    now()
  FROM jsonb_array_elements(currencies_data) AS c
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    symbol = EXCLUDED.symbol,
    rate_usd = EXCLUDED.rate_usd,
    updated_at = now();
END;
$function$
;

