CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  email text CHECK (email IS NULL OR char_length(email) <= 255),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 40),
  topic text NOT NULL DEFAULT 'general' CHECK (char_length(topic) <= 60),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 3000),
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','mn')),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT ALL ON public.inquiries TO service_role;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send an inquiry" ON public.inquiries
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE public.order_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 1 AND 120),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 4 AND 40),
  email text CHECK (email IS NULL OR char_length(email) <= 255),
  delivery_address text CHECK (delivery_address IS NULL OR char_length(delivery_address) <= 500),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 1000),
  items jsonb NOT NULL,
  subtotal_mnt integer NOT NULL CHECK (subtotal_mnt >= 0),
  payment_method text NOT NULL DEFAULT 'pending' CHECK (payment_method IN ('pending','qpay','store')),
  status text NOT NULL DEFAULT 'requested',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.order_requests TO anon, authenticated;
GRANT ALL ON public.order_requests TO service_role;
ALTER TABLE public.order_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit an order request" ON public.order_requests
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'requested');