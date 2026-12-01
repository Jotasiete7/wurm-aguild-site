-- ============================================================
-- RETROSPECTIVA ALIANÇA GOLDFISH 2026 — VOTAÇÃO ABERTA AO VIVO
-- Execute este script no SQL Editor do projeto wurm-guild:
-- https://supabase.com/dashboard/project/gzhvqprdrtudyokhgxlj/sql/new
-- ============================================================

CREATE TABLE IF NOT EXISTS public.gala_2026_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id TEXT NOT NULL CHECK (char_length(category_id) BETWEEN 2 AND 40),
    nominee_index SMALLINT NOT NULL CHECK (nominee_index BETWEEN 0 AND 10),
    voter_name TEXT NOT NULL CHECK (char_length(voter_name) BETWEEN 2 AND 40),
    voter_token TEXT NOT NULL CHECK (char_length(voter_token) BETWEEN 8 AND 80),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (category_id, voter_name)
);

CREATE INDEX IF NOT EXISTS idx_gala_2026_votes_cat ON public.gala_2026_votes (category_id);

ALTER TABLE public.gala_2026_votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read gala 2026 votes" ON public.gala_2026_votes;
CREATE POLICY "Public read gala 2026 votes"
    ON public.gala_2026_votes FOR SELECT USING (true);

-- RPC atômica: registra voto por morador/categoria e permite que o próprio dispositivo altere seu voto,
-- impedindo que outro dispositivo sobrescreva o voto de um morador que já votou.
CREATE OR REPLACE FUNCTION public.cast_gala_2026_vote(
    p_category_id TEXT,
    p_nominee_index SMALLINT,
    p_voter_name TEXT,
    p_voter_token TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_existing_token TEXT;
BEGIN
    SELECT voter_token INTO v_existing_token
    FROM public.gala_2026_votes
    WHERE category_id = p_category_id AND voter_name = p_voter_name;

    IF v_existing_token IS NOT NULL AND v_existing_token <> p_voter_token THEN
        RETURN jsonb_build_object('success', false, 'reason', 'name_taken');
    END IF;

    INSERT INTO public.gala_2026_votes (category_id, nominee_index, voter_name, voter_token, updated_at)
    VALUES (p_category_id, p_nominee_index, p_voter_name, p_voter_token, now())
    ON CONFLICT (category_id, voter_name)
    DO UPDATE SET nominee_index = EXCLUDED.nominee_index, updated_at = now();

    RETURN jsonb_build_object('success', true);
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.gala_2026_votes TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cast_gala_2026_vote(TEXT, SMALLINT, TEXT, TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
