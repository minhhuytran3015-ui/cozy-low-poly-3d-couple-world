CREATE SCHEMA IF NOT EXISTS private;

CREATE TABLE IF NOT EXISTS private.app_config (
  key text PRIMARY KEY,
  val text NOT NULL
);

INSERT INTO private.app_config (key, val)
VALUES ('push_secret_hash', 'd4606a6976b792d299af50852a6b758b7ea1bd1b5c05f93a8a073aa6f6f6a6ca')
ON CONFLICT (key) DO UPDATE SET val = EXCLUDED.val;

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint text UNIQUE NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  character text NOT NULL CHECK (character IN ('boy', 'girl')),
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.push_subscriptions FROM anon, authenticated;

CREATE OR REPLACE FUNCTION private.verify_push_secret(p_secret text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = private, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM private.app_config
    WHERE key = 'push_secret_hash'
      AND val = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  );
$$;

CREATE OR REPLACE FUNCTION public.upsert_push_subscription(
  p_secret text,
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_character text,
  p_user_agent text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF NOT private.verify_push_secret(p_secret) THEN
    RAISE EXCEPTION 'unauthorized' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.push_subscriptions (endpoint, p256dh, auth, character, user_agent, updated_at)
  VALUES (p_endpoint, p_p256dh, p_auth, p_character, p_user_agent, now())
  ON CONFLICT (endpoint) DO UPDATE SET
    p256dh = EXCLUDED.p256dh,
    auth = EXCLUDED.auth,
    character = EXCLUDED.character,
    user_agent = EXCLUDED.user_agent,
    updated_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_push_subscription(
  p_secret text,
  p_endpoint text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF NOT private.verify_push_secret(p_secret) THEN
    RAISE EXCEPTION 'unauthorized' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.push_subscriptions WHERE endpoint = p_endpoint;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_target_push_subscriptions(
  p_secret text,
  p_sender_character text
)
RETURNS TABLE (endpoint text, p256dh text, auth text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF NOT private.verify_push_secret(p_secret) THEN
    RAISE EXCEPTION 'unauthorized' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT ps.endpoint, ps.p256dh, ps.auth
  FROM public.push_subscriptions ps
  WHERE ps.character <> p_sender_character;
END;
$$;
