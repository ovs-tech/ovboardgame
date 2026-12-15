'use client';

import { tr } from '../../lib/i18n';
import { Glyph, Hero } from '../card-art';
import { who as seatName } from '../../lib/names';
import { useEffect, useRef, useState } from 'react';
import { bot } from '../../lib/dau-sung/bot';
import { CARDS, HEROES, LANG, type Kind } from '../../lib/dau-sung/cards';
import { DauSung } from '../../lib/dau-sung/game';
import { actor, answers, canPlay, distance, reach, ROLE_NAMES, type State } from '../../lib/dau-sung/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { CardAsk, CardDocs, type CardDoc } from '../card-info';
import { GameLog } from '../log';
import { Face, Peek } from '../peek';
import { Heap } from '../pile';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('4–7 người. Cảnh trưởng lộ mặt, các vai còn lại giấu: Cảnh phó, Cướp, Kẻ hai mang. Mỗi người thêm một nhân vật có tài riêng.'),
  tr('Cảnh trưởng và phó thắng khi hết Cướp và Kẻ hai mang. Cướp thắng khi Cảnh trưởng gục. Kẻ hai mang thắng khi là người cuối cùng.'),
  tr('Đầu lượt rút 2 lá, đánh tuỳ ý (Nổ súng 1 phát mỗi lượt), cuối lượt chỉ giữ số lá bằng số máu.'),
  tr('Chỉ bắn được người trong tầm súng. Khoảng cách tính theo chỗ ngồi, ngựa và ống ngắm làm thay đổi.'),
  tr('Hạ Cướp được thưởng 3 lá. Cảnh trưởng bắn nhầm phó thì mất hết bài.'),
  tr('Bấm dấu ? trên lá để xem công dụng. Chạm lá để chọn, rồi chọn người hoặc bấm Dùng.'),
];
const art = (k: Kind) => <Glyph n={k === 'ne' ? 'ne_dan' : k} />;
const tint = (k: Kind) => (CARDS[k].gear ? '#cfe3f5' : '#f7e6c4');
const doc = (k: Kind): CardDoc => ({
  icon: art(k), name: CARDS[k].name, note: CARDS[k].note, color: tint(k),
  tag: tr('{0} lá', CARDS[k].n), group: CARDS[k].gear ? tr('Trang bị (đặt xuống, giữ tác dụng)') : tr('Lá đánh một lần'),
});
const heroDoc = (i: number): CardDoc => ({
  icon: <Hero i={i} />, name: HEROES[i]!.name, note: HEROES[i]!.note, color: '#f3d36b', tag: tr('{0} máu', HEROES[i]!.life), group: tr('Nhân vật'),
});
const DOCS = [...(Object.keys(CARDS) as Kind[]).map(doc).sort((a, b) => a.group!.localeCompare(b.group!)), ...HEROES.map((_, i) => heroDoc(i))];
const face = (k: Kind, key: number, onClick?: () => void, picked?: boolean) => (
  <Face key={key} icon={art(k)} title={CARDS[k].name} color={tint(k)} info={doc(k)} onClick={onClick} picked={picked} />
);

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { players, turn, pending, over, winner, log, shop, deck } = state;
  const [picked, setPicked] = useState<number[]>([]);
  const who = actor(state);
  const places = spots(players.length);
  const mover = useRef(who);
  useEffect(() => { mover.current = who; }, [who]);
  useEffect(() => setPicked([]), [who, turn, players[turn]!.hand.length]);
  useEffect(() => { if (log.length) feedback(over ? 'win' : 'step'); }, [log.join(), over]);
  useBot(!over && isBot(who), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  const actions = (p: number) => {
    const me = players[p]!;
    if (pending) {
      const list = answers(state);
      return (
        <>
          <p className="hint">{pending.kind === 'chophien' ? tr('Chọn một lá ở chợ') : pending.kind === 'ban' ? tr('Đỡ đạn (cần {0} Né)', pending.need) : tr('Bỏ một lá Nổ súng')}</p>
          <div className="face-row">{list.map((k, i) => face(k, i, () => moves.respond!(k)))}</div>
          {pending.kind !== 'chophien' && <button className="big small" onClick={() => moves.respond!(null)}>{tr('Chịu mất máu')}</button>}
          <p className="hint">{tr('Trên tay: ')}{me.hand.map((k, i) => <span key={i}>{art(k)}</span>)}</p>
        </>
      );
    }
    const chosen = picked.map((i) => me.hand[i]!);
    const one = chosen.length === 1 ? chosen[0]! : null;
    const extra = Math.max(0, me.hand.length - me.life);
    const others = players.map((_, t) => t).filter((t) => t !== p);
    return (
      <>
        <div className="face-row">
          {me.hand.map((k, i) => face(k, i, () => setPicked((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i])), picked.includes(i)))}
        </div>
        {one && <p className="hint">{CARDS[one].note}</p>}
        <div className="row">
          {one && canPlay(state, one) && <button className="big small primary" onClick={() => moves.play!(one, -1)}>{tr('Dùng')}</button>}
          {one && others.filter((t) => canPlay(state, one, t)).map((t) => (one === 'moctui' || one === 'phada') ? (
            <span key={t} className="row">
              {players[t]!.hand.length > 0 && <button className="big small" onClick={() => moves.play!(one, t)}>{tr('Bài N{0}', t + 1)}</button>}
              {players[t]!.gear.map((g, i) => <button key={i} className="big small" onClick={() => moves.play!(one, t, g)}>{art(g)} N{t + 1}</button>)}
            </span>
          ) : (
            <button key={t} className="big small" onClick={() => moves.play!(one, t)}>→ {seatName(t)}</button>
          ))}
          {me.hero === LANG && chosen.length === 2 && me.life < me.max && <button className="big small" onClick={() => moves.heal!(chosen)}>{tr('Bỏ 2 hồi máu')}</button>}
          <button className="big small" disabled={chosen.length !== extra && extra > 0} onClick={() => moves.end!(extra ? chosen : [])}>
            {extra ? tr('Bỏ {0} lá, hết lượt', extra) : tr('Hết lượt')}
          </button>
        </div>
      </>
    );
  };

  return (
    <Table me={seatHere}
      seats={players.map((pl, p) => ({
        at: places[p]!,
        active: !over && p === who,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} · {3} lá{4}', seatName(p), isBot(p) && tr(' (máy)'), pl.life ? '❤️'.repeat(pl.life) : '💀', pl.hand.length, (pl.role === 'canhsat' || !pl.life || over) && ` · ${ROLE_NAMES[pl.role]}`)}</p>
            <p className="hint">
              <CardAsk doc={heroDoc(pl.hero)} className="card-name">{HEROES[pl.hero]!.name}</CardAsk>{tr(' · tầm {0}{1} ', reach(pl), p !== who && pl.life > 0 && tr(' · cách {0}', distance(state, who, p)))}{pl.gear.map((g, i) => <CardAsk key={i} doc={doc(g)} className="card-name">{art(g)}</CardAsk>)}
            </p>
            {!over && own(p) && pl.life > 0 && (
              <Peek turnKey={who} label={p === who ? tr('Chạm để xem bài') : tr('Xem vai của tôi')}>
                <p className="hint">{tr('Vai:')} <b>{ROLE_NAMES[pl.role]}</b> · {HEROES[pl.hero]!.note}</p>
                {p === who ? actions(p) : seatHere !== null && <div className="face-row">{pl.hand.map((k, i) => face(k, i))}</div>}
              </Peek>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      {winner ? <p className="status">{tr('{0} thắng!', winner)}</p> : <p className="hint">{tr('Lượt {0} · nọc {1}', seatName(turn), deck.length)}</p>}
      {state.discard.length > 0 && (
        <Heap items={state.discard.map((k, i) => ({ key: `${i}-${k}`, from: places[mover.current], node: face(k, i) }))} />
      )}
      {shop.length > 0 && <div className="face-row">{shop.map((k, i) => face(k, i))}</div>}
      <GameLog lines={log} />
    </Table>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={DauSung} players={[4, 5, 6, 7]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
