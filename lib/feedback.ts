'use client';
// Âm thanh tổng hợp bằng Web Audio (không cần file) và rung. Dùng chung cho mọi game.

import { stepSound } from './sound/sound';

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

/** Tiếng sột soạt (giấy, sỏi): nhiễu trắng qua bộ lọc. */
function noise(freq: number, length: number, delay = 0, volume = 0.3) {
  const at = ctx!.currentTime + delay;
  const buffer = ctx!.createBuffer(1, Math.ceil(ctx!.sampleRate * length), ctx!.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx!.createBufferSource();
  const filter = ctx!.createBiquadFilter();
  const gain = ctx!.createGain();
  src.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  src.connect(filter).connect(gain).connect(ctx!.destination);
  src.start(at);
}

const SOUNDS = {
  rattle: () => tone(500 + Math.random() * 900, 0.04, 0, 'square'),
  step: () => tone(320, 0.08),
  place: () => { noise(900, 0.05, 0, 0.5); tone(180, 0.09, 0, 'sine'); }, // quân gỗ chạm bàn
  card: () => { noise(2600, 0.13); noise(1400, 0.06, 0.09, 0.2); }, // lá bài quẹt rồi nằm xuống
  coin: () => { tone(1568, 0.09, 0, 'sine'); tone(2093, 0.22, 0.07, 'sine'); }, // xu, đá quý
  stone: () => { noise(3200, 0.03, 0, 0.4); tone(740 + Math.random() * 180, 0.06, 0, 'sine'); }, // thả một viên sỏi
  capture: () => [392, 523, 784].forEach((f, i) => tone(f, 0.16, i * 0.06)), // ăn quân
  boom: () => { noise(160, 0.6, 0, 0.9); tone(60, 0.5, 0, 'sawtooth'); },
  kick: () => { tone(120, 0.3, 0, 'sawtooth'); tone(70, 0.4, 0.08, 'sawtooth'); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, i * 0.15)),
};
// iOS không hỗ trợ navigator.vibrate, chỉ Android rung.
const BUZZ = { rattle: 10, step: 15, place: 15, card: 12, coin: 20, stone: 8, capture: [30, 30, 60], boom: [120, 40, 200], kick: [80, 40, 160], win: [100, 60, 100, 60, 200] };

/** Bộ tiếng riêng của skin; tiếng nào không khai thì dùng tiếng gốc. */
const PACKS: Record<string, Partial<typeof SOUNDS>> = {
  newyear: {
    rattle: () => tone(1100 + Math.random() * 900, 0.05),
    step: () => { tone(880, 0.14, 0, 'sine'); tone(1320, 0.2, 0.04, 'sine'); }, // tiếng khánh
    // Pháo nổ lách tách rồi một câu ngũ cung đi lên.
    win: () => {
      for (let i = 0; i < 10; i++) noise(700 + Math.random() * 2000, 0.07, i * 0.08 + Math.random() * 0.04, 0.5);
      [523, 587, 659, 784, 880, 1047].forEach((f, i) => tone(f, 0.3, 0.9 + i * 0.14, 'sine'));
    },
  },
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

export function feedback(wanted: keyof typeof SOUNDS) {
  if (isMuted()) return;
  // 'step' nghĩa là "vừa đi một nước": mỗi game một chất liệu riêng.
  const kind = wanted === 'step' ? stepSound(document.querySelector('.screen.game')?.getAttribute('data-game')) : wanted;
  navigator.vibrate?.(BUZZ[kind]);
  if (ctx?.state === 'running') (PACKS[document.documentElement.dataset.skin ?? '']?.[kind] ?? SOUNDS[kind])();
}
