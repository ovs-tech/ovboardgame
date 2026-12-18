'use client';
// Xúc xắc 3D: giữ để lắc trong tay, thả ra để đổ.
import { tr } from '../lib/i18n';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { feedback, unlockAudio } from '../lib/feedback';
import { still } from './box-fx';

// Vẽ bằng SVG vì ký tự ⚀..⚅ hiển thị khác nhau giữa các máy.
const PIPS = ['4', '0,8', '0,4,8', '0,2,6,8', '0,2,4,6,8', '0,2,3,5,6,8'];
// Góc xoay khối để mặt n quay ra trước; thứ tự mặt khớp với .face-n trong CSS.
const SHOW = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]] as const;
const THROW_MS = 1000;

function Die({ value, spin }: { value: number; spin: number }) {
  const [x, y] = SHOW[value - 1]!;
  return (
    <span className="die-slot">
      <span className="die-shadow" />
      <span className="die3d">
      <span className="cube" style={{ transform: `rotateX(${x + spin * 720}deg) rotateY(${y + spin * 360}deg)` }}>
        {PIPS.map((pips, n) => (
          <svg key={n} className={`face face-${n + 1}`} viewBox="-.3 -.3 3.6 3.6" aria-hidden>
            {pips.split(',').map(Number).map((i) => (
              <circle key={i} cx={(i % 3) + 0.5} cy={Math.floor(i / 3) + 0.5} r={0.34} fill={n === 0 ? '#c62828' : '#1d2433'} />
            ))}
          </svg>
        ))}
      </span>
      </span>
    </span>
  );
}

/** Một viên văng khỏi cốc về phía giữa bàn (phía trên, theo hướng người ngồi), nảy hai cái rồi nằm lại. */
function toss(slot: Element, index: number, count: number) {
  const side = (index - (count - 1) / 2) * 36 + (Math.random() - 0.5) * 30; // hai viên tách nhau ra
  const high = 70 + Math.random() * 40;
  const timing = { duration: THROW_MS - 80 + Math.random() * 80, easing: 'linear' };
  // Mỗi nhịp: [mốc thời gian, lệch ngang, độ cao]. Lên chậm dần, rơi nhanh dần.
  const path = [[0, 0, 0], [0.3, 0.7, 1], [0.55, 1, 0], [0.68, 0.8, 0.28], [0.8, 0.5, 0], [0.88, 0.3, 0.08], [1, 0, 0]] as const;
  const ease = (i: number) => (path[i + 1]?.[2] ?? 0) > path[i]![2] ? 'ease-out' : 'ease-in';
  slot.querySelector('.die3d')!.animate(path.map(([offset, x, y], i) => (
    { offset, easing: ease(i), translate: `${side * x}px ${-high * y}px`, scale: `${1 + y * 0.45}` }
  )), timing);
  slot.querySelector('.die-shadow')!.animate(path.map(([offset, x, y], i) => (
    { offset, easing: ease(i), translate: `${side * x}px 0`, scale: `${1 - y * 0.5}`, opacity: 1 - y * 0.7 }
  )), timing);
}

/** Theo dõi cú đổ đang bay, để chưa cho đi quân và chưa lộ kết quả. */
export function useThrow() {
  const [spin, setSpin] = useState(0);
  const [rolling, setRolling] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const throwDice = (roll: () => void) => {
    roll();
    setSpin((n) => n + 1);
    setRolling(true);
    feedback('rattle');
    timer.current = setTimeout(() => { setRolling(false); feedback('step'); }, THROW_MS);
  };
  return { spin, rolling, throwDice };
}

export function DiceCup({ values, spin, flying, enabled, onThrow }: {
  values: number[];
  spin: number;
  /** Cốc này vừa đổ, xúc xắc đang bay. */
  flying: boolean;
  enabled: boolean;
  onThrow: () => void;
}) {
  const [shaking, setShaking] = useState(false);
  const cup = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!flying || still()) return;
    const slots = cup.current!.querySelectorAll('.die-slot');
    slots.forEach((slot, i) => toss(slot, i, slots.length));
  }, [flying, spin]);
  useEffect(() => {
    if (!shaking) return;
    const timer = setInterval(() => feedback('rattle'), 90);
    return () => clearInterval(timer);
  }, [shaking]);
  return (
    <button ref={cup} className={`cup${shaking ? ' shaking' : ''}${flying ? ' flying' : ''}`} disabled={!enabled}
      aria-label={tr('Xúc xắc {0}. Giữ để lắc, thả để đổ.', values.join(tr(' và ')))}
      onPointerDown={() => { unlockAudio(); setShaking(true); }}
      onPointerLeave={() => setShaking(false)}
      onPointerCancel={() => setShaking(false)}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => { unlockAudio(); setShaking(false); onThrow(); }}>
      {values.map((v, i) => <Die key={i} value={v} spin={spin} />)}
    </button>
  );
}
