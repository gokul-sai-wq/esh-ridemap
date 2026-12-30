import { Platform, Vibration } from 'react-native';

/**
 * Plays a pleasant two-tone arrival chime via Web Audio API (no external audio file needed).
 */
export function playArrivalChime(): void {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const AudioCtx =
        (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const playNote = (freq: number, start: number, duration: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + duration);
        };

        // Crisp E5 -> A5 chime
        playNote(659.25, now, 0.25);
        playNote(880, now + 0.18, 0.4);
      }
    } else {
      Vibration.vibrate([0, 220, 120, 220]);
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export async function requestPushPermission(): Promise<boolean> {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const res = await Notification.requestPermission();
    return res === 'granted';
  } catch {
    return false;
  }
}

export function sendArrivalPushNotification(title: string, body: string): void {
  playArrivalChime();

  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          tag: 'ridemap-5min-stop-alert',
        });
      } catch {
        // Fallback silently if browser blocks Notification constructor
      }
    }
  }
}
