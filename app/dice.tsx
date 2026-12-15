'use client';
// Xúc xắc 3D: giữ để lắc trong tay, thả ra để đổ.
import { tr } from '../lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { feedback, unlockAudio } from '../lib/feedback';

// Vẽ bằng SVG vì ký tự ⚀..⚅ hiển thị khác nhau giữa các máy.
const PIPS = ['4', '0,8', '0,4,8', '0,2,6,8', '0,2,4,6,8', '0,2,3,5,6,8'];
// Góc xoay khối để mặt n quay ra trước; thứ tự mặt khớp với .face-n trong CSS.
const SHOW = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]] as const;
const THROW_MS = 1000;

function Die({ value, spin }: { value: number; spin: number }) {
  const [x, y] = SHOW[value - 1]!;
  return (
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
  );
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

export function DiceCup({ values, spin, enabled, onThrow }: {
  values: number[];
  spin: number;
  enabled: boolean;
  onThrow: () => void;
}) {
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    if (!shaking) return;
    const timer = setInterval(() => feedback('rattle'), 90);
    return () => clearInterval(timer);
  }, [shaking]);
  return (
    <button className={shaking ? 'cup shaking' : 'cup'} disabled={!enabled}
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
