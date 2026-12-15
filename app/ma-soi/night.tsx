'use client';
// Một lượt gọi trong đêm. Vai không còn làm được gì vẫn được gọi rồi tự qua, để không lộ ai đã chết.
import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useRef, useState } from 'react';
import { canAct, holder, mustSteal, neighbours, OPTIONAL, picks, targets, type State, type Step } from '../../lib/ma-soi/rules';
import { ROLES } from '../../lib/ma-soi/roles';
import type { Moves } from '../shell';
import { actorsOf } from '../../lib/ma-soi/room';
import { Ring, useBots } from './ring';
import { useSay } from './say';
import type { You } from '../../lib/ma-soi/room';

/** [lời gọi, việc cần làm, nút kết thúc lượt] */
export const CALLS: Record<Step, [string, string, string]> = {
  thief: [tr('Ăn trộm dậy đi'), tr('Chọn một lá dư để đổi, hoặc giữ lá cũ.'), tr('Giữ lá cũ')],
  cupid: [tr('Thần tình yêu dậy đi'), tr('Chạm hai người để ghép đôi.'), tr('Ghép đôi')],
  lovers: [tr('Cặp đôi mở mắt'), tr('Hai người được tô nhận ra nhau.'), tr('Cặp đôi ngủ đi')],
  wildchild: [tr('Đứa trẻ hoang dậy đi'), tr('Chạm vào thần tượng của bạn.'), tr('Đứa trẻ hoang ngủ đi')],
  halfwolf: [tr('Sói lai dậy đi'), tr('Chọn phe của bạn.'), ''],
  sisters: [tr('Hai chị em dậy đi'), tr('Mở mắt nhận nhau.'), tr('Hai chị em ngủ đi')],
  brothers: [tr('Ba anh em dậy đi'), tr('Mở mắt nhận nhau.'), tr('Ba anh em ngủ đi')],
  seer: [tr('Tiên tri dậy đi'), tr('Chạm vào người muốn soi.'), tr('Tiên tri ngủ đi')],
  fox: [tr('Cáo dậy đi'), tr('Chạm một người để đánh hơi người đó và hai bên.'), tr('Cáo ngủ đi')],
  guard: [tr('Bảo vệ dậy đi'), tr('Chạm vào người muốn che đêm nay.'), tr('Bảo vệ ngủ đi')],
  wolves: [tr('Sói dậy đi'), tr('Sói chạm vào người muốn cắn.'), tr('Sói ngủ đi')],
  alpha: [tr('Sói nguyền dậy đi'), tr('Cắn chết hay biến thành sói?'), tr('Cứ cắn')],
  infected: [tr('Người bị nguyền mở mắt'), tr('Người được tô từ nay là sói.'), tr('Ngủ đi')],
  bigbad: [tr('Sói to xấu dậy đi'), tr('Chạm vào người muốn cắn thêm.'), tr('Sói to xấu ngủ đi')],
  whitewolf: [tr('Sói trắng dậy đi'), tr('Chạm vào một con sói để giết, hoặc bỏ qua.'), tr('Sói trắng ngủ đi')],
  witch: [tr('Phù thủy dậy đi'), tr('Muốn độc ai thì chạm vào người đó.'), tr('Phù thủy ngủ đi')],
  raven: [tr('Con quạ dậy đi'), tr('Chạm vào người muốn nguyền, hoặc bỏ qua.'), tr('Con quạ ngủ đi')],
  piper: [tr('Người thổi sáo dậy đi'), tr('Chạm vào người muốn thôi miên.'), tr('Người thổi sáo ngủ đi')],
  charmed: [tr('Người bị thôi miên mở mắt'), tr('Những người được tô nhận ra nhau.'), tr('Ngủ đi')],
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
  const isBot = useBots();
  // Một máy: lượt này chỉ có ghế máy được gọi, máy tự làm.
  const actors = you ? [] : actorsOf(state, step);
  const botTurn = actors.length > 0 && actors.every(isBot);
  const able = !botTurn && (you ? you.acting : canAct(state, step));
  const [picked, setPicked] = useState<number[]>(you && you.probed !== null ? [you.probed] : []);
  const [looked, setChecked] = useState(false); // tiên tri, cáo: đã xem kết quả
  const checked = you ? you.found !== null : looked;
  const [heal, setHeal] = useState(false);
  useSay(you ? '' : title); // máy riêng mà đọc lên thì lộ vai

  // Không ai làm được gì: chờ một lúc như người thật rồi qua.
  const act = useRef(moves.act!);
  useEffect(() => { act.current = moves.act!; });
  useEffect(() => {
    if (able || botTurn) return;
    const timer = setTimeout(() => act.current([]), 4000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [able, botTurn]);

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
        <p className="ms-red">{tr('Bầy sói cắn {0}.', who(victim))}</p>
      )}
      {checked && (
        <h2 className={found ? 'ms-red' : 'ms-gold'}>
          {step === 'seer' ? (found ? tr('Là sói') : tr('Không phải sói')) : found ? tr('Có sói') : tr('Không có sói')}
        </h2>
      )}

      {!able ? <p className="ms-gold">…</p>
        : step === 'thief' ? (
          <>
            {state.spare.map((card, i) => (
              <button key={i} className="ms-button gold" onClick={() => submit([i])}>{tr('Lấy {0}', ROLES[card].name)}</button>
            ))}
            <button className="ms-button" disabled={mustSteal(state)} onClick={() => submit([])}>{done}</button>
          </>
        ) : step === 'halfwolf' ? (
          <>
            <button className="ms-button gold" onClick={() => submit([0])}>{tr('Làm dân làng')}</button>
            <button className="ms-button red" onClick={() => submit([1])}>{tr('Theo bầy sói')}</button>
          </>
        ) : step === 'alpha' ? (
          <>
            <button className="ms-button red" onClick={() => submit([1])}>{tr('Nguyền thành sói')}</button>
            <button className="ms-button" onClick={() => submit([])}>{done}</button>
          </>
        ) : step === 'witch' ? (
          <>
            {state.potions.heal && victim !== null && (
              <button className="ms-button" aria-pressed={heal} onClick={() => setHeal(!heal)}>
                {heal ? tr('✓ Đang dùng bình cứu') : tr('Dùng bình cứu')}
              </button>
            )}
            <button className="ms-button gold" onClick={() => submit([heal ? 1 : 0, picked[0] ?? -1])}>{done}</button>
          </>
        ) : reveals && !checked ? (
          <>
            <button className="ms-button gold" disabled={!ready} onClick={() => (you ? moves.probe!(picked[0]) : setChecked(true))}>
              {step === 'seer' ? tr('Soi') : tr('Đánh hơi')}
            </button>
            {step === 'fox' && <button className="ms-button" onClick={() => submit([])}>{tr('Bỏ qua')}</button>}
          </>
        ) : (
          <>
            {/* Chưa chọn đủ thì nút mờ; lượt được bỏ qua thì có thêm nút riêng. */}
            <button className="ms-button gold" disabled={!ready} onClick={() => submit(picked)}>{done}</button>
            {count > 0 && OPTIONAL.includes(step) && !checked && (
              <button className="ms-button" onClick={() => submit([])}>{tr('Bỏ qua')}</button>
            )}
          </>
        )}
      {step === 'wolves' && holder(state, 'littlegirl') >= 0 && <small>{tr('Cô bé được hé mắt nhìn trộm.')}</small>}
    </Ring>
  );
}
