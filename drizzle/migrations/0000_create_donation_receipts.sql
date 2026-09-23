-- Donation receipt submissions: donors record a completed UPI / bank transfer here so the
-- office can issue the 80G receipt. Anonymous visitors may only insert.

CREATE TABLE public.donation_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL,
  contact text NOT NULL,
  pan text,
  amount numeric(12,2) NOT NULL,
  utr text NOT NULL,
  transaction_date date,
  method text NOT NULL DEFAULT 'UPI / QR scan',
  notes text,
  status text NOT NULL DEFAULT 'new',
  website text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT donation_receipts_name_len CHECK (char_length(btrim(donor_name)) BETWEEN 1 AND 200),
  CONSTRAINT donation_receipts_contact_len CHECK (char_length(btrim(contact)) BETWEEN 3 AND 200),
  CONSTRAINT donation_receipts_utr_len CHECK (char_length(btrim(utr)) BETWEEN 4 AND 120),
  CONSTRAINT donation_receipts_amount_positive CHECK (amount > 0)
);

GRANT INSERT ON public.donation_receipts TO anon;
GRANT SELECT, UPDATE ON public.donation_receipts TO authenticated;
GRANT ALL ON public.donation_receipts TO service_role;

ALTER TABLE public.donation_receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Donors can submit receipt details"
  ON public.donation_receipts FOR INSERT
  TO anon, authenticated
  WITH CHECK (website = '' AND status = 'new');

CREATE POLICY "Staff can read receipts"
  ON public.donation_receipts FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));

CREATE POLICY "Staff can update receipt status"
  ON public.donation_receipts FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));

CREATE POLICY "Admins can delete receipts"
  ON public.donation_receipts FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));