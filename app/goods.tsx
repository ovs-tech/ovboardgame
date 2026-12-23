// Hình vẽ cho các ký hiệu hàng hoá (xu, thóc, gỗ, khiên…). Dữ liệu và chữ dịch vẫn ghi bằng ký tự;
// lúc vẽ lên bàn thì đổi sang hình, để máy nào cũng thấy giống nhau.
import { cloneElement, isValidElement, type ReactNode } from 'react';
import { tr } from '../lib/i18n';

const INK = '#22160f';
const dot = (x: number, y: number, r: number, fill: string) => <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth="1" />;
const path = (d: string, fill = 'none', w = 1.2) => <path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;

/** Ký tự → [tên đọc lên, hình trong khung 16×16]. */
const ART: Record<string, [() => string, ReactNode]> = {
  '💰': [() => tr('xu'), <>{dot(8, 8, 6.5, '#e9a92c')}{path('M6 6h4v4H6z', '#f7dc8a')}</>],
  '⭐': [() => tr('điểm'), path('M8 1.5l2 4.4 4.7.5-3.5 3.2 1 4.7L8 11.9l-4.2 2.4 1-4.7-3.5-3.2 4.7-.5z', '#f5c531')],
  '🌾': [() => tr('thóc'), <>{([[5, 6, -35], [11, 6, 35], [8, 4.5, 0], [5.5, 11, -35], [10.5, 11, 35]] as const).map(([x, y, r]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2.3" ry="3.8" transform={`rotate(${r} ${x} ${y})`} fill="#e9b949" stroke={INK} strokeWidth=".9" />)}</>],
  '👥': [() => tr('dân phu'), <>{dot(5, 5, 2.6, '#f1c7a0')}{path('M1 14c0-7 8-7 8 0z', '#35619c')}{dot(11, 6, 2.6, '#f1c7a0')}{path('M7 15c0-7 8-7 8 0z', '#b83b3f')}</>],
  '🌲': [() => tr('gỗ'), <>{path('M2 6h10v6H2z', '#a5713f')}<ellipse cx="12" cy="9" rx="2.4" ry="3" fill="#e2bd86" stroke={INK} />{dot(12, 9, .8, '#a5713f')}</>],
  '🗿': [() => tr('đá'), <>{path('M2 13L4 6l4-3 5 4 1 6z', '#a9adb4')}{path('M8 3L7 9l7 4')}</>],
  '🧱': [() => tr('gạch'), <>{path('M1.5 4h13v8h-13z', '#c0653d')}{path('M1.5 8h13M8 4v4M5 8v4M11 8v4')}</>],
  '⛓️': [() => tr('sắt'), <>{path('M3 5h10l2 7H1z', '#7d8794')}{path('M5 7h6')}</>],
  '🍶': [() => tr('gốm'), path('M5.5 2h5l-1 3c5 2 4 7 2 9h-7c-2-2-3-7 2-9z', '#27737a')],
  '📜': [() => tr('giấy'), <>{path('M3 2h10v12H3z', '#fbf1d8')}{path('M5 5h6M5 8h6M5 11h4')}</>],
  '🧣': [() => tr('lụa'), path('M2 3q4 3 8 0t4 2l-2 9q-4-3-8 0l-3-2z', '#8a4a86')],
  '🛡️': [() => tr('khiên'), <>{path('M8 1.500l6 2c0 6-2 9-6 11-4-2-6-5-6-11z', '#b83b3f')}{path('M8 4v8')}</>],
  '⚕️': [() => tr('y thuật'), <>{dot(8, 8, 6.5, '#fbf1d8')}<path d="M6.8 4h2.4v2.8H12v2.4H9.200V12H6.800V9.200H4V6.800h2.800z" fill="#2f7d55" /></>],
  '⚙️': [() => tr('cơ khí'), <>{path('M8 1.500v13M1.500 8h13M3.400 3.400l9.200 9.200M12.600 3.400l-9.200 9.200', 'none', 2.2)}{dot(8, 8, 4, '#c9ced6')}{dot(8, 8, 1.3, INK)}</>],
  '📖': [() => tr('văn chương'), <>{path('M1.500 3q4-1.500 6.500 1 2.500-2.500 6.500-1v10q-4-1.500-6.500 1-2.500-2.500-6.500-1z', '#fbf1d8')}{path('M8 4v10')}</>],
  '✳️': [() => tr('thiên văn'), path('M8 1l1.600 5.400L15 8l-5.400 1.600L8 15l-1.600-5.400L1 8l5.400-1.600z', '#4c86d6')],
  '🔭': [() => tr('quan trắc'), <>{path('M2 9l9-6 3 4-9 5z', '#9a6a14')}{path('M7 10l-2 5M8 10l3 5')}</>],
  '🧭': [() => tr('địa lý'), <>{dot(8, 8, 6.5, '#fbf1d8')}{path('M8 3l2 5H6z', '#b83b3f', .9)}{path('M8 13l-2-5h4z', '#35619c', .9)}</>],
  '👁': [() => tr('lộ thẻ'), <>{path('M1 8q7-9 14 0-7 9-14 0z', '#fbf1d8')}{dot(8, 8, 2.6, '#b83b3f')}</>],
};

const SPLIT = new RegExp(`(${Object.keys(ART).join('|')})`, 'u');

/** Đổi mọi ký hiệu hàng hoá trong chữ (kể cả chữ nằm sâu trong phần tử) thành hình. */
export function icons(node: ReactNode): ReactNode {
  if (typeof node === 'string') {
    if (!SPLIT.test(node)) return node;
    return node.split(SPLIT).map((part, i) => {
      const art = ART[part];
      return art ? <svg key={i} className="goods" viewBox="0 0 16 16" role="img" aria-label={art[0]()}>{art[1]}</svg> : part;
    });
  }
  if (Array.isArray(node)) return node.map((child, i) => <span key={i} style={{ display: 'contents' }}>{icons(child)}</span>);
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) {
    return cloneElement(node, undefined, icons(node.props.children));
  }
  return node;
}
