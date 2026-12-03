import { createClient } from '@supabase/supabase-js';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

function getEnvConfig() {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const pushSecret = (process.env.PUSH_SERVER_SECRET || '').trim();
  return { supabaseUrl, supabaseAnonKey, pushSecret };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { supabaseUrl, supabaseAnonKey, pushSecret } = getEnvConfig();
  if (!supabaseUrl || !supabaseAnonKey || !pushSecret) {
    return res.status(500).json({ error: 'Push server not configured' });
  }

  const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<
    string,
    unknown
  >;

  const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : '';
  if (!endpoint.startsWith('https://') || endpoint.length > 1000) {
    return res.status(400).json({ error: 'Invalid push endpoint' });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  if (req.method === 'DELETE') {
    const { error } = await supabase.rpc('delete_push_subscription', {
      p_secret: pushSecret,
      p_endpoint: endpoint,
    });
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(200).json({ ok: true });
  }

  const character = body.character === 'boy' || body.character === 'girl' ? body.character : null;
  const keys =
    typeof body.keys === 'object' && body.keys !== null
      ? (body.keys as Record<string, unknown>)
      : null;
  const p256dh = keys && typeof keys.p256dh === 'string' ? keys.p256dh.trim() : '';
  const auth = keys && typeof keys.auth === 'string' ? keys.auth.trim() : '';
  const userAgent =
    typeof body.userAgent === 'string' ? body.userAgent.slice(0, 240) : null;

  if (!character || !p256dh || !auth || p256dh.length > 512 || auth.length > 256) {
    return res.status(400).json({ error: 'Invalid subscription payload' });
  }

  const { error } = await supabase.rpc('upsert_push_subscription', {
    p_secret: pushSecret,
    p_endpoint: endpoint,
    p_p256dh: p256dh,
    p_auth: auth,
    p_character: character,
    p_user_agent: userAgent,
  });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ ok: true });
}
