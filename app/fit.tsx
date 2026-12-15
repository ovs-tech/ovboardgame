'use client';
// Giữ bàn chơi nằm gọn trong màn hình: bàn nào to quá chỗ thì thu nhỏ lại, không để trang phải cuộn.
import { useLayoutEffect, useRef, type ReactNode } from 'react';

const MIN = 0.55;

export function Fit({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = inner.current!;
    let frame = 0;
    const set = (z: number) => {
      // Vừa chỗ thì không đặt transform, để các lớp phủ toàn màn hình vẫn bám theo màn hình.
      el.style.transform = z < 1 ? `scale(${z})` : '';
      el.style.width = el.style.height = z < 1 ? `${100 / z}%` : '';
    };
    // Đo theo bố cục (offsetHeight), không dùng scrollHeight: lá bài đang bay sẽ làm số đo phồng lên.
    const need = () => {
      const flow = ([...el.children] as HTMLElement[]).filter((c) => !/fixed|absolute/.test(getComputedStyle(c).position));
      return flow.reduce((h, c) => h + c.offsetHeight, 0) + 8 * Math.max(0, flow.length - 1);
    };
    const fit = () => {
      let z = 1;
      set(z);
      // Thu nhỏ thì bên trong rộng ra, dàn lại được, nên đo vài lần.
      for (let i = 0; i < 4 && z > MIN; i++) {
        const ratio = el.clientHeight / need();
        if (!(ratio < 0.995)) break;
        z = Math.max(MIN, z * ratio);
        set(z);
      }
    };
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const size = new ResizeObserver(later);
    size.observe(el.parentElement!);
    const content = new MutationObserver(later);
    content.observe(el, { childList: true, characterData: true, subtree: true });
    fit();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      content.disconnect();
    };
  }, []);
  return (
    <div className="fit">
      <div className="fit-inner" ref={inner}>{children}</div>
    </div>
  );
}
