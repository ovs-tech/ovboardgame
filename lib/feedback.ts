'use client';
// Âm thanh tổng hợp bằng Web Audio (không cần file) và rung. Dùng chung cho mọi game.

const KEY = 'ovbg.muted';
let ctx: AudioContext | undefined;

export const isMuted = () => localStorage.getItem(KEY) === '1';
export const setMuted = (muted: boolean) => localStorage.setItem(KEY, muted ? '1' : '0');

/** Một tiếng "cộc" ngắn; delay tính bằng giây. */
function tone(freq: number, length: number, delay = 0, type: OscillatorType = 'triangle') {
  const at = ctx!.currentTime + delay;
  const osc = ctx!.createOscillator();
  const gain = ctx!.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.25, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(ctx!.destination);
  osc.start(at);
  osc.stop(at + length);
}

const SOUNDS = {
  rattle: () => tone(500 + Math.random() * 900, 0.04, 0, 'square'),
  step: () => tone(320, 0.08),
  kick: () => { tone(120, 0.3, 0, 'sawtooth'); tone(70, 0.4, 0.08, 'sawtooth'); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, i * 0.15)),
};
// iOS không hỗ trợ navigator.vibrate, chỉ Android rung.
const BUZZ = { rattle: 10, step: 15, kick: [80, 40, 160], win: [100, 60, 100, 60, 200] };

/** Bộ tiếng riêng của skin; tiếng nào không khai thì dùng tiếng gốc. */
const PACKS: Record<string, Partial<typeof SOUNDS>> = {
  christmas: {
    rattle: () => tone(2200 + Math.random() * 1400, 0.06, 0, 'sine'), // chuông xe tuần lộc
    step: () => { tone(1319, 0.18, 0, 'sine'); tone(1976, 0.12, 0, 'sine'); },
    // Câu đầu bài Jingle Bells (1857, đã thuộc phạm vi công cộng).
    win: () => [[659, 0], [659, .18], [659, .36], [659, .72], [659, .9], [659, 1.08], [659, 1.44], [784, 1.62], [523, 1.86], [587, 2.04], [659, 2.22]]
      .forEach(([f, at]) => tone(f!, 0.3, at, 'sine')),
  },
};

/** Trình duyệt chỉ cho phát tiếng sau khi người dùng chạm: gọi trong sự kiện chạm đầu tiên. */
export function unlockAudio() {
  ctx ??= new AudioContext();
  void ctx.resume();
}

export function feedback(kind: keyof typeof SOUNDS) {
  if (isMuted()) return;
  navigator.vibrate?.(BUZZ[kind]);
  if (ctx?.state === 'running') (PACKS[document.documentElement.dataset.skin ?? '']?.[kind] ?? SOUNDS[kind])();
}
