import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterType } from '../components/character/types';

const VAPID_PUBLIC_KEY = (import.meta.env.VITE_VAPID_PUBLIC_KEY || '').trim();
const COOLDOWN_STORAGE_KEY = 'cozy_last_push_notify_at_v1';
const AUTO_NOTIFY_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer;
}

function detectIosNonStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  if (!isIos) return false;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return !isStandalone;
}

interface UsePushNotificationsOptions {
  activeCharacter: CharacterType;
}

export const usePushNotifications = ({ activeCharacter }: UsePushNotificationsOptions) => {
  const isSupported =
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window &&
    Boolean(VAPID_PUBLIC_KEY);

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const isIosNonStandalone = detectIosNonStandalone();
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (!isSupported) return;
    let active = true;

    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        if (!active) return;
        swRegRef.current = reg;
        return reg.pushManager.getSubscription();
      })
      .then((sub) => {
        if (active && sub) {
          setIsSubscribed(true);
        }
      })
      .catch(() => {
        // Ignore registration errors in unsupported/private contexts
      });

    return () => {
      active = false;
    };
  }, [isSupported]);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      setFeedback(
        isIosNonStandalone
          ? 'Trên iPhone, hãy bấm Chia sẻ → Thêm vào Màn hình chính rồi mở lại để bật thông báo.'
          : 'Trình duyệt này chưa hỗ trợ Web Push.'
      );
      return false;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setFeedback('Bạn đã từ chối quyền thông báo. Hãy bật lại trong cài đặt trình duyệt.');
        return false;
      }

      const reg = swRegRef.current || (await navigator.serviceWorker.ready);
      swRegRef.current = reg;

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      const json = sub.toJSON();
      const resp = await fetch('/api/push-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: sub.endpoint,
          keys: json.keys,
          character: activeCharacter,
          userAgent: navigator.userAgent,
        }),
      });

      if (!resp.ok) {
        setFeedback('Không lưu được đăng ký thông báo. Hãy kiểm tra cấu hình server.');
        return false;
      }

      setIsSubscribed(true);
      setFeedback('Đã bật thông báo trên thiết bị này!');
      return true;
    } catch {
      setFeedback('Không thể bật thông báo trên thiết bị này.');
      return false;
    } finally {
      setBusy(false);
    }
  }, [activeCharacter, isIosNonStandalone, isSupported]);

  const unsubscribe = useCallback(async (): Promise<void> => {
    setBusy(true);
    setFeedback(null);
    try {
      const reg = swRegRef.current || (await navigator.serviceWorker.ready);
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch('/api/push-subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setIsSubscribed(false);
      setFeedback('Đã tắt thông báo trên thiết bị này.');
    } catch {
      setFeedback('Không thể tắt thông báo lúc này.');
    } finally {
      setBusy(false);
    }
  }, []);

  const notifyPartner = useCallback(
    async (roomCode?: string | null, force = false): Promise<boolean> => {
      if (typeof window === 'undefined') return false;

      if (!force) {
        try {
          const last = Number(window.localStorage.getItem(COOLDOWN_STORAGE_KEY) || '0');
          if (Date.now() - last < AUTO_NOTIFY_COOLDOWN_MS) {
            return false;
          }
        } catch {
          // Ignore storage read error
        }
      }

      if (force) {
        setBusy(true);
        setFeedback(null);
      }

      try {
        const resp = await fetch('/api/push-notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            senderCharacter: activeCharacter,
            roomCode: roomCode || undefined,
          }),
        });

        if (!resp.ok) {
          if (force) setFeedback('Chưa gửi được thông báo. Hãy kiểm tra cấu hình server.');
          return false;
        }

        const data = (await resp.json()) as { sent?: number; noTargets?: boolean };
        try {
          window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
        } catch {
          // Ignore storage write error
        }

        if (force) {
          if (data.noTargets || !data.sent) {
            setFeedback('Người ấy chưa bật thông báo trên điện thoại của họ.');
          } else {
            setFeedback('Đã gửi thông báo tới điện thoại người ấy!');
          }
        }
        return true;
      } catch {
        if (force) setFeedback('Lỗi kết nối khi gửi thông báo.');
        return false;
      } finally {
        if (force) setBusy(false);
      }
    },
    [activeCharacter]
  );

  return {
    isSupported,
    isIosNonStandalone,
    isSubscribed,
    busy,
    feedback,
    subscribe,
    unsubscribe,
    notifyPartner,
  };
};

export default usePushNotifications;
