'use client';
// Thẻ linh vật cuối ván: máy chọn sẵn câu và linh vật, chạm để lật, muốn tự chọn thì mở bảng riêng.
// Tấm trên màn hình chính là tấm được gửi đi thành ảnh.
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { tr } from '../lib/i18n';
import { who } from '../lib/names';
import { MASCOTS, mascotName, MOODS, moodName, POSES, quips, type Mascot, type Mood } from '../lib/result/quips';
import type { Result } from '../lib/result/result';
import { wrap } from '../lib/result/wrap';
import { MascotArt } from './mascot';
import { Popup } from './popup';
import { appUrl } from './report';

const W = 540, H = 675;
const TONE: Record<Mood, { back: string; ink: string }> = {
  mung: { back: '#ffe9a8', ink: '#a8381f' },
  bun: { back: '#d5e6f2', ink: '#2c4a75' },
  treu: { back: '#f6d8e6', ink: '#7a2f63' },
};
const FONT = "system-ui, 'Segoe UI', Roboto, sans-serif";

export interface Who {
  /** Tên người (hoặc phe) thắng; rỗng khi hoà hay cả bàn cùng thua. */
  won: string[];
  lost: string[];
}

export function namesOf(result: Result): Who {
  return { won: result.team ? [result.team] : result.winners.map(who), lost: result.losers.map(who) };
}

function headline(mood: Mood, { won, lost }: Who) {
  if (mood === 'mung') return tr('{0} thắng!', won.join(', '));
  if (mood === 'bun') return lost.length ? tr('Chia bùn cùng {0}', lost.join(', ')) : won.length ? tr('Chia bùn với phe thua') : tr('Ván này chia đều bùn');
  return lost.length ? tr('{0} ơi…', lost.join(', ')) : tr('Ai thua đâu rồi?');
}

/** Tên điền vào câu vui: mỗi câu gọi một người. */
function calledOut(mood: Mood, { won, lost }: Who, n: number) {
  const list = mood === 'mung' ? won : lost;
  return list.length ? list[n % list.length]! : won.length ? tr('phe thua') : tr('cả bàn');
}

const random = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;

/** Ảnh PNG của tấm thẻ (gấp đôi cỡ vẽ). */
async function toPng(svg: SVGSVGElement): Promise<Blob> {
  const xml = new XMLSerializer().serializeToString(svg);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  canvas.getContext('2d')!.drawImage(img, 0, 0, W * 2, H * 2);
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('toBlob'))), 'image/png'));
}

function CardArt({ svgRef, game, mascot, mood, at, title, quip }: {
  svgRef?: Ref<SVGSVGElement>;
  game: string;
  mascot: Mascot;
  mood: Mood;
  at: number;
  title: string;
  quip: string;
}) {
  const pose = POSES[mood][at % 2]!;
  const tone = TONE[mood];
  const head = wrap(title, 26).slice(0, 2);
  const body = wrap(quip, 30);
  const url = typeof location === 'undefined' ? '' : appUrl(); // lúc dựng trang tĩnh chưa có địa chỉ
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${title} ${quip}`} fontFamily={FONT}>
      <rect width={W} height={H} rx="34" fill={tone.back} />
      <rect x="14" y="14" width={W - 28} height={H - 28} rx="24" fill="none" stroke={tone.ink} strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
      <text x={W / 2} y="54" textAnchor="middle" fontSize="20" fontWeight="700" fill={tone.ink}>{game}</text>
      <g textAnchor="middle" fontSize="38" fontWeight="800" fill={tone.ink}>
        {head.map((line, i) => <text key={i} x={W / 2} y={102 + i * 44}>{line}</text>)}
      </g>
      <g transform={`translate(${W / 2} 363) scale(.93)`}><MascotArt mascot={mascot} pose={pose} /></g>
      <path d="M60 508H250L270 486L290 508H480Q506 508 506 534V604Q506 630 480 630H60Q34 630 34 604V534Q34 508 60 508Z" fill="#fffaf0" stroke="#22160f" strokeWidth="4" strokeLinejoin="round" />
      <g textAnchor="middle" fontSize="27" fontWeight="700" fill="#22160f">
        {body.map((line, i) => <text key={i} x={W / 2} y={578 - (body.length - 1) * 17 + i * 34}>{line}</text>)}
      </g>
      <text x={W / 2} y="654" textAnchor="middle" fontSize="16" fill={tone.ink}>{`${mascotName(mascot)} · OV Board Game · ${url.replace(/^https?:\/\//, '').replace(/\/$/, '')}`}</text>
    </svg>
  );
}

/** Tấm thẻ và nút gửi; kiểu câu, linh vật và `extra` nằm trong bảng tuỳ chọn mở riêng. */
export function ResultCards({ game, names, extra }: { game: string; names: Who; extra?: ReactNode }) {
  // Chưa ai thắng thì không có gì để chúc mừng.
  const moods = MOODS.filter((m) => m !== 'mung' || names.won.length);
  const [mood, setMood] = useState<Mood>(() => random(moods));
  const [mascot, setMascot] = useState<Mascot>(() => random(MASCOTS));
  const [n, setN] = useState(() => Math.floor(Math.random() * 12));
  const [note, setNote] = useState('');
  const [picking, setPicking] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const png = useRef<Blob | null>(null);

  const at = n % 4; // mỗi kiểu có bốn câu
  const raw = quips(mascot, mood, calledOut(mood, names, n))[at]!;
  const quip = raw.charAt(0).toLocaleUpperCase() + raw.slice(1); // "cả bàn" đứng đầu câu
  const title = headline(mood, names);
  const card = { game, mascot, mood, at, title, quip };
  const url = typeof location === 'undefined' ? '' : appUrl();
  const flip = () => setN((x) => x + 1);

  // Vẽ ảnh sẵn: iOS chỉ mở bảng chia sẻ khi gọi ngay trong lúc chạm.
  useEffect(() => {
    let stale = false;
    png.current = null;
    setNote('');
    toPng(svg.current!).then((b) => { if (!stale) png.current = b; }, () => {});
    return () => { stale = true; };
  }, [mascot, mood, quip, title]);

  const share = async () => {
    try {
      const blob = png.current ?? (await toPng(svg.current!));
      const file = new File([blob], 'ov-board-game.png', { type: 'image/png' });
      const data = { files: [file], text: `${title} ${quip}\n${url}` };
      if (navigator.canShare?.(data)) return await navigator.share(data);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setNote(tr('Đã lưu ảnh thẻ, gửi vào nhóm chat nhé.'));
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote(tr('Không gửi được thẻ này.'));
    }
  };

  const face = (ref?: Ref<SVGSVGElement>) => (
    <button className="flash" key={`${mascot}-${mood}-${n}`} onClick={flip} aria-label={tr('Lật thẻ khác')}>
      <CardArt svgRef={ref} {...card} />
    </button>
  );

  return (
    <section className="result-cards">
      {face(svg)}
      <div className="result-tools">
        <button className="send-btn" onClick={share}>{tr('Gửi thẻ này')}</button>
        <button className="gold-btn" aria-haspopup="dialog" onClick={() => setPicking(true)}>{tr('Tuỳ chọn thẻ')}</button>
      </div>
      {note && <p className="mode" role="status">{note}</p>}
      {picking && (
        <Popup label={tr('Tuỳ chọn thẻ')} onClose={() => setPicking(false)}>
          <div className="result-cards">
            <div className="chips" role="group" aria-label={tr('Kiểu thẻ')}>
              {moods.map((m) => <button key={m} className="chip" aria-pressed={m === mood} onClick={() => setMood(m)}>{moodName(m)}</button>)}
            </div>
            {face()}
            <p className="mode">{tr('Chạm thẻ để lật câu khác')}</p>
            <div className="chips" role="group" aria-label={tr('Linh vật')}>
              {MASCOTS.map((m) => <button key={m} className="chip" aria-pressed={m === mascot} onClick={() => setMascot(m)}>{mascotName(m)}</button>)}
            </div>
            {extra}
            <button className="primary-btn" autoFocus onClick={() => setPicking(false)}>{tr('Xong')}</button>
          </div>
        </Popup>
      )}
    </section>
  );
}
