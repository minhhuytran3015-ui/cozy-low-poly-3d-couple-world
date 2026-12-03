import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

interface SubRow {
  endpoint: string;
  p256dh: string;
  auth: string;
}

const ROOM_CODE_REGEX = /^[a-zA-Z0-9_-]{4,24}$/;

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const pushSecret = (process.env.PUSH_SERVER_SECRET || '').trim();
  const vapidPublic = (
    process.env.VAPID_PUBLIC_KEY ||
    process.env.VITE_VAPID_PUBLIC_KEY ||
    ''
  ).trim();
  const vapidPrivate = (process.env.VAPID_PRIVATE_KEY || '').trim();

  if (!supabaseUrl || !supabaseAnonKey || !pushSecret || !vapidPublic || !vapidPrivate) {
    return res.status(500).json({ error: 'Push server not configured' });
  }

  const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<
    string,
    unknown
  >;

  const senderCharacter =
    body.senderCharacter === 'boy' || body.senderCharacter === 'girl'
      ? body.senderCharacter
      : null;

  if (!senderCharacter) {
    return res.status(400).json({ error: 'Invalid senderCharacter' });
  }

  const rawRoom = typeof body.roomCode === 'string' ? body.roomCode.trim() : '';
  const roomCode = rawRoom && ROOM_CODE_REGEX.test(rawRoom) ? rawRoom : '';
  const senderName = senderCharacter === 'boy' ? 'Minh Huy' : 'Ngọc Hân';

  const customMsg =
    typeof body.message === 'string' && body.message.trim()
      ? body.message.trim().slice(0, 140)
      : `${senderName} đang ở trong phòng kỷ niệm nè! Bấm để vào cùng nhé.`;

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data, error } = await supabase.rpc('get_target_push_subscriptions', {
    p_secret: pushSecret,
    p_sender_character: senderCharacter,
  });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  const targets = (Array.isArray(data) ? data : []) as SubRow[];
  if (targets.length === 0) {
    return res.status(200).json({ ok: true, sent: 0, noTargets: true });
  }

  webpush.setVapidDetails('mailto:couple-world@example.com', vapidPublic, vapidPrivate);

  const payload = JSON.stringify({
    title: `💞 ${senderName} đang online`,
    body: customMsg,
    url: roomCode ? `/?room=${encodeURIComponent(roomCode)}` : '/',
    tag: 'couple-world-online',
  });

  let sent = 0;
  await Promise.all(
    targets.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload
        );
        sent++;
      } catch (err: unknown) {
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? (err as { statusCode?: number }).statusCode
            : undefined;
        if (statusCode === 404 || statusCode === 410) {
          await supabase.rpc('delete_push_subscription', {
            p_secret: pushSecret,
            p_endpoint: sub.endpoint,
          });
        }
      }
    })
  );

  return res.status(200).json({ ok: true, sent });
}
