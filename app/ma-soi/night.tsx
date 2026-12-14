'use client';
// Một lượt gọi trong đêm. Vai không còn làm được gì vẫn được gọi rồi tự qua, để không lộ ai đã chết.
import { who } from '../../lib/names';
import { useEffect, useRef, useState } from 'react';
import { canAct, holder, mustSteal, neighbours, OPTIONAL, picks, targets, type State, type Step } from '../../lib/ma-soi/rules';
import { ROLES } from '../../lib/ma-soi/roles';
import type { Moves } from '../shell';
import { Ring } from './ring';
import { useSay } from './say';
import type { You } from '../../lib/ma-soi/room';

/** [lời gọi, việc cần làm, nút kết thúc lượt] */
export const CALLS: Record<Step, [string, string, string]> = {
  thief: ['Ăn trộm dậy đi', 'Chọn một lá dư để đổi, hoặc giữ lá cũ.', 'Giữ lá cũ'],
  cupid: ['Thần tình yêu dậy đi', 'Chạm hai người để ghép đôi.', 'Ghép đôi'],
  lovers: ['Cặp đôi mở mắt', 'Hai người được tô nhận ra nhau.', 'Cặp đôi ngủ đi'],
  wildchild: ['Đứa trẻ hoang dậy đi', 'Chạm vào thần tượng của bạn.', 'Đứa trẻ hoang ngủ đi'],
  halfwolf: ['Sói lai dậy đi', 'Chọn phe của bạn.', ''],
  sisters: ['Hai chị em dậy đi', 'Mở mắt nhận nhau.', 'Hai chị em ngủ đi'],
  brothers: ['Ba anh em dậy đi', 'Mở mắt nhận nhau.', 'Ba anh em ngủ đi'],
  seer: ['Tiên tri dậy đi', 'Chạm vào người muốn soi.', 'Tiên tri ngủ đi'],
  fox: ['Cáo dậy đi', 'Chạm một người để đánh hơi người đó và hai bên.', 'Cáo ngủ đi'],
  guard: ['Bảo vệ dậy đi', 'Chạm vào người muốn che đêm nay.', 'Bảo vệ ngủ đi'],
  wolves: ['Sói dậy đi', 'Sói chạm vào người muốn cắn.', 'Sói ngủ đi'],
  alpha: ['Sói nguyền dậy đi', 'Cắn chết hay biến thành sói?', 'Cứ cắn'],
  infected: ['Người bị nguyền mở mắt', 'Người được tô từ nay là sói.', 'Ngủ đi'],
  bigbad: ['Sói to xấu dậy đi', 'Chạm vào người muốn cắn thêm.', 'Sói to xấu ngủ đi'],
  whitewolf: ['Sói trắng dậy đi', 'Chạm vào một con sói để giết, hoặc bỏ qua.', 'Sói trắng ngủ đi'],
  witch: ['Phù thủy dậy đi', 'Muốn độc ai thì chạm vào người đó.', 'Phù thủy ngủ đi'],
  raven: ['Con quạ dậy đi', 'Chạm vào người muốn nguyền, hoặc bỏ qua.', 'Con quạ ngủ đi'],
  piper: ['Người thổi sáo dậy đi', 'Chạm vào người muốn thôi miên.', 'Người thổi sáo ngủ đi'],
  charmed: ['Người bị thôi miên mở mắt', 'Những người được tô nhận ra nhau.', 'Ngủ đi'],
};

/** Ghế được tô sẵn ở các lượt chỉ để nhận mặt. */
function marked(state: State, step: Step): number[] {
  const seats = state.alive.flatMap((a, i) => (a ? [i] : []));
  if (step === 'lovers') return state.lovers ?? [];
  if (step === 'sisters' || step === 'brothers') return seats.filter((i) => state.roles[i] === step);
  if (step === 'infected') return state.tonight.wolf === null ? [] : [state.tonight.wolf];
  if (step === 'charmed') return seats.filter((i) => state.charmed[i]);
  return [];
}

export function Night({ state, moves, you }: {
  state: State;
  moves: Moves;
  /** Trong phòng: máy này chỉ có phần của mình, những gì cần tính từ cả bàn đã tính sẵn. */
  you?: You;
}) {
  const step = state.steps[0]!;
  const [title, hint, done] = CALLS[step];
  const able = you ? you.acting : canAct(state, step);
  const [picked, setPicked] = useState<number[]>(you && you.probed !== null ? [you.probed] : []);
  const [looked, setChecked] = useState(false); // tiên tri, cáo: đã xem kết quả
  const checked = you ? you.found !== null : looked;
  const [heal, setHeal] = useState(false);
  useSay(you ? '' : title); // máy riêng mà đọc lên thì lộ vai

  // Không ai làm được gì: chờ một lúc như người thật rồi qua.
  const act = useRef(moves.act!);
  useEffect(() => { act.current = moves.act!; });
  useEffect(() => {
    if (able) return;
    const timer = setTimeout(() => act.current([]), 4000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [able]);

  const count = you ? you.count : step === 'witch' ? 1 : picks(state, step);
  const allowed = !able || checked ? [] : you ? you.allowed : step === 'witch' && !state.potions.poison ? [] : targets(state, step);
  const toggle = (i: number) => setPicked((now) =>
    now.includes(i) ? now.filter((x) => x !== i) : [...now, i].slice(-count));
  const submit = (args: number[]) => moves.act!(args);
  const reveals = step === 'seer' || step === 'fox';
  const found = reveals && checked
    ? you ? you.found! : (step === 'seer' ? picked : neighbours(state, picked[0]!)).some((i) => state.wolf[i])
    : false;
  const victim = state.tonight.wolf;
  const ready = picked.length === count;

  return (
    <Ring state={state} picked={able ? (picked.length ? picked : you ? you.marked : marked(state, step)) : []} allowed={allowed}
      onPick={allowed.length ? toggle : undefined}>
      <span aria-hidden style={{ fontSize: 40 }}>🌙</span>
      <h2>{title}</h2>
      <p>{hint}</p>

      {able && (step === 'alpha' || step === 'witch') && victim !== null && (step === 'alpha' || state.potions.heal) && (
        <p className="ms-red">Bầy sói cắn {who(victim)}.</p>
      )}
      {checked && (
        <h2 className={found ? 'ms-red' : 'ms-gold'}>
          {step === 'seer' ? (found ? 'Là sói' : 'Không phải sói') : found ? 'Có sói' : 'Không có sói'}
        </h2>
      )}

      {!able ? <p className="ms-gold">…</p>
        : step === 'thief' ? (
          <>
            {state.spare.map((card, i) => (
              <button key={i} className="ms-button gold" onClick={() => submit([i])}>Lấy {ROLES[card].name}</button>
            ))}
            <button className="ms-button" disabled={mustSteal(state)} onClick={() => submit([])}>{done}</button>
          </>
        ) : step === 'halfwolf' ? (
          <>
            <button className="ms-button gold" onClick={() => submit([0])}>Làm dân làng</button>
            <button className="ms-button red" onClick={() => submit([1])}>Theo bầy sói</button>
          </>
        ) : step === 'alpha' ? (
          <>
            <button className="ms-button red" onClick={() => submit([1])}>Nguyền thành sói</button>
            <button className="ms-button" onClick={() => submit([])}>{done}</button>
          </>
        ) : step === 'witch' ? (
          <>
            {state.potions.heal && victim !== null && (
              <button className="ms-button" aria-pressed={heal} onClick={() => setHeal(!heal)}>
                {heal ? '✓ Đang dùng bình cứu' : 'Dùng bình cứu'}
              </button>
            )}
            <button className="ms-button gold" onClick={() => submit([heal ? 1 : 0, picked[0] ?? -1])}>{done}</button>
          </>
        ) : reveals && !checked ? (
          <>
            <button className="ms-button gold" disabled={!ready} onClick={() => (you ? moves.probe!(picked[0]) : setChecked(true))}>
              {step === 'seer' ? 'Soi' : 'Đánh hơi'}
            </button>
            {step === 'fox' && <button className="ms-button" onClick={() => submit([])}>Bỏ qua</button>}
          </>
        ) : (
          <>
            {/* Chưa chọn đủ thì nút mờ; lượt được bỏ qua thì có thêm nút riêng. */}
            <button className="ms-button gold" disabled={!ready} onClick={() => submit(picked)}>{done}</button>
            {count > 0 && OPTIONAL.includes(step) && !checked && (
              <button className="ms-button" onClick={() => submit([])}>Bỏ qua</button>
            )}
          </>
        )}
      {step === 'wolves' && holder(state, 'littlegirl') >= 0 && <small>Cô bé được hé mắt nhìn trộm.</small>}
    </Ring>
  );
}
