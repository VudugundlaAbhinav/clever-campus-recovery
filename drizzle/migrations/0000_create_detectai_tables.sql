CREATE TABLE public.found_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  zone text NOT NULL,
  found_at timestamptz NOT NULL,
  category text NOT NULL DEFAULT 'Unknown',
  color text NOT NULL DEFAULT 'Unknown',
  brand text NOT NULL DEFAULT 'Unknown',
  description text NOT NULL DEFAULT '',
  photo_path text,
  status text NOT NULL DEFAULT 'available',
  is_sample boolean NOT NULL DEFAULT false
);
CREATE INDEX found_items_status_created_idx ON public.found_items (status, created_at DESC);

CREATE TABLE public.found_item_secrets (
  found_item_id uuid PRIMARY KEY REFERENCES public.found_items(id) ON DELETE CASCADE,
  hidden_details jsonb NOT NULL
);

CREATE TABLE public.lost_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  description text NOT NULL,
  zone text NOT NULL,
  lost_at timestamptz NOT NULL,
  category text,
  color text,
  brand text,
  photo_path text,
  is_sample boolean NOT NULL DEFAULT false
);
CREATE INDEX lost_items_created_idx ON public.lost_items (created_at DESC);

CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  lost_item_id uuid NOT NULL REFERENCES public.lost_items(id) ON DELETE CASCADE,
  found_item_id uuid NOT NULL REFERENCES public.found_items(id) ON DELETE CASCADE,
  confidence integer NOT NULL,
  reasoning text NOT NULL DEFAULT '',
  location_note text NOT NULL DEFAULT '',
  time_note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  UNIQUE (lost_item_id, found_item_id)
);
CREATE INDEX matches_found_item_idx ON public.matches (found_item_id);
CREATE INDEX matches_created_idx ON public.matches (created_at DESC);

CREATE TABLE public.verification_sessions (
  match_id uuid PRIMARY KEY REFERENCES public.matches(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'in_progress',
  recovery_pin text
);

CREATE TABLE public.agent_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  agent text NOT NULL,
  handoff_to text,
  action text NOT NULL,
  detail text NOT NULL DEFAULT ''
);

GRANT SELECT ON public.found_items, public.lost_items, public.matches, public.agent_logs TO anon, authenticated;
GRANT ALL ON public.found_items, public.found_item_secrets, public.lost_items, public.matches, public.verification_sessions, public.agent_logs TO service_role;

ALTER TABLE public.found_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.found_item_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view found items" ON public.found_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can view lost items" ON public.lost_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can view matches" ON public.matches FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can view agent logs" ON public.agent_logs FOR SELECT TO anon, authenticated USING (true);