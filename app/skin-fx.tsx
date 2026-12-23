'use client';
// Hiệu ứng theo skin. Ở đây chỉ dựng khung; hình và chuyển động nằm trong app/skins/*.css,
// skin không khai báo thì các phần này ẩn (xem globals.css).
import { useEffect, useState } from 'react';
import { still } from './box-fx';

const decorated = () => {
  const { skin, motion } = document.documentElement.dataset;
  return skin !== 'wood' && motion !== 'off';
};

/** Pháo giấy lúc hết ván; skin đổi thành đồ trang trí của nó. */
export function Celebrate() {
  const [pieces] = useState(() => Array.from({ length: 36 }, () => ({
    left: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 1.2}s`,
    animationDuration: `${2 + Math.random() * 1.6}s`,
  })));
  if (still()) return null;
  return <div className="celebrate" aria-hidden>{pieces.map((style, i) => <i key={i} style={style} />)}</div>;
}

/** Chạm vào đâu thì tung vài bông ở đó. */
export function TapSpark() {
  useEffect(() => {
    const spark = (e: PointerEvent) => {
      if (!decorated() || still()) return;
      const el = document.createElement('div');
      el.className = 'tap-spark';
      el.setAttribute('aria-hidden', 'true');
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      el.append(...Array.from({ length: 6 }, () => document.createElement('i')));
      document.body.append(el);
      setTimeout(() => el.remove(), 600);
    };
    addEventListener('pointerdown', spark, { passive: true });
    return () => removeEventListener('pointerdown', spark);
  }, []);
  return null;
}

/** Nón đội cho quân trên bàn SVG; (0, 0) là tâm quân, `r` là bán kính quân. */
export function PieceHat({ r }: { r: number }) {
  return (
    <g className="skin-hat" transform={`scale(${r}) rotate(18) translate(0 -.75)`} aria-hidden>
      <path d="M-.8 0C-.6-.9 .2-1.25 .65-.9Q1.05-.6 1.05-.05L.75-.15Q.7-.55 .4-.6L.75 0Z" fill="#c4323a" />
      <rect x={-0.95} y={-0.14} width={1.85} height={0.4} rx={0.2} fill="#fff" />
      <circle cx={1.05} cy={0} r={0.24} fill="#fff" />
    </g>
  );
}
