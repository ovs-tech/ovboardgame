'use client';
// Lấy hộp khỏi kệ và mở nắp hộp. Máy bật "giảm chuyển động" thì bỏ qua hiệu ứng (trừ khi bật lại trong Cài đặt).
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { feedback } from '../lib/feedback';
import { Cover } from './covers';
import { gameInfo } from './games';

/** Bỏ hiệu ứng: máy bật "giảm chuyển động" và người chơi không bảo vẫn diễn (Cài đặt). */
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  && document.documentElement.dataset.fx !== 'on';

/** Hộp rời kệ từ chỗ `from`, bay ra giữa màn và lật sang mặt sau. */
export function PullBox({ slug, from, onDone }: { slug: string; from: DOMRect; onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useLayoutEffect(() => {
    const scale = Math.min((innerWidth * 0.78) / from.width, (innerHeight * 0.7) / from.height);
    const dx = innerWidth / 2 - (from.left + from.width / 2);
    const dy = innerHeight / 2 - (from.top + from.height / 2);
    const move = box.current!.animate([
      { transform: 'none' },
      { transform: `translate(${dx * 0.15}px, ${dy * 0.15 - 34}px) rotate(-5deg) scale(1.08)`, offset: 0.22 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotateY(0deg)`, offset: 0.66 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotateY(180deg)` },
    ], { duration: 1000, easing: 'cubic-bezier(.45, .05, .3, 1)', fill: 'forwards' });
    move.onfinish = () => done.current();
    return () => move.cancel();
  }, [from]);
  const info = gameInfo(slug);
  return createPortal(
    <div className="fx-back" onClick={() => done.current()}>
      <div ref={box} className="fx-pull" style={{ left: from.left, top: from.top, width: from.width, height: from.height, '--box': info.color } as CSSProperties}>
        <div className="fx-face"><Cover slug={slug} /></div>
        <div className="fx-face fx-rear"><strong>{info.name}</strong><p>{info.about}</p></div>
      </div>
    </div>,
    document.body,
  );
}

/** Nắp hộp nhấc lên, để lộ đồ chơi bên trong, rồi mới bày bàn. */
export function OpenBox({ slug, onDone }: { slug: string; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  const called = useRef(false);
  const finish = () => {
    if (called.current) return;
    called.current = true;
    done.current();
  };
  useEffect(() => {
    const thud = setTimeout(() => feedback('step'), 350);
    const end = setTimeout(finish, 1700);
    return () => { clearTimeout(thud); clearTimeout(end); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const info = gameInfo(slug);
  return createPortal(
    <div className="fx-back fx-unbox" onClick={finish} style={{ '--box': info.color } as CSSProperties}>
      <div className="fx-kit">
        <div className="fx-tray" aria-hidden>
          <i className="fx-booklet">{info.name}</i>
          <i className="fx-deck" />
          <i className="fx-die">⚄</i>
          <i className="fx-token" /><i className="fx-token" /><i className="fx-token" />
        </div>
        <div className="fx-lid"><Cover slug={slug} /></div>
      </div>
    </div>,
    document.body,
  );
}
