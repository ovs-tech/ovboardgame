'use client';

import { tr } from '../../lib/i18n';
import { Glyph, type GlyphName } from '../card-art';
import { who as seatName } from '../../lib/names';
import { useEffect, useState } from 'react';
import { actor, bot } from '../../lib/bom-hen-gio/bot';
import { BomHenGio } from '../../lib/bom-hen-gio/game';
import { CARDS, type Kind, type State } from '../../lib/bom-hen-gio/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { CardDocs, type CardDoc } from '../card-info';
import { GameLog } from '../log';
import { Face, Peek } from '../peek';
import { Heap, useLaid } from '../pile';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi người 7 lá và 1 lá Gỡ bom. Tới lượt: đánh bao nhiêu lá tuỳ ý, rồi rút 1 lá để hết lượt.'),
  tr('Rút trúng Bom: có Gỡ bom thì gỡ và giấu bom lại vào nọc, không có thì bị loại. Người cuối cùng còn lại thắng.'),
  tr('Ép lượt: khỏi rút, người sau phải rút 2 lượt. Né lượt: khỏi rút một lượt. Xin bài: người bị chọn cho bạn một lá.'),
  tr('Xáo nọc, Soi 3 lá trên cùng. Chặn!: ai cũng đánh được để huỷ lá vừa ra, kể cả huỷ lá Chặn.'),
  tr('Hai lá giống nhau: rút trộm một lá. Ba lá giống nhau: đòi đúng một loại lá.'),
  tr('Đánh bài xong, chờ một nhịp xem có ai Chặn rồi bấm Cho qua.'),
];
const CAT = tr('Không có phép riêng. Đánh đôi giống nhau để rút trộm một lá, đánh ba để đòi đúng một loại lá.');
const NOTES: Record<Kind, [string, string]> = {
  bom: [tr('số người trừ 1'), tr('Rút trúng mà không có lá Gỡ bom thì bạn bị loại.')],
  go: [tr('mỗi người 1 lá, thêm vài lá trong nọc'), tr('Tự dùng khi bạn rút trúng Bom. Gỡ xong bạn giấu bom lại vào nọc ở chỗ tuỳ chọn.')],
  ep: [tr('4 lá'), tr('Hết lượt mà khỏi rút, người sau phải đi 2 lượt. Đang bị ép còn từ 2 lượt mà ép tiếp thì người sau nhận số còn lại cộng 2.')],
  ne: [tr('4 lá'), tr('Bỏ qua một lượt mà khỏi rút. Đang bị ép thì chỉ né được một lượt.')],
  xin: [tr('4 lá'), tr('Chọn một người. Người đó tự chọn một lá đưa cho bạn.')],
  xao: [tr('4 lá'), tr('Xáo lại cả nọc.')],
  soi: [tr('5 lá'), tr('Xem riêng 3 lá trên cùng của nọc, lá đầu được rút trước.')],
  chan: [tr('5 lá'), tr('Đánh được cả khi không phải lượt mình, để huỷ lá vừa ra. Chặn đè lên lá Chặn thì lá bị chặn lại có hiệu lực.')],
  meo0: [tr('4 lá'), CAT], meo1: [tr('4 lá'), CAT], meo2: [tr('4 lá'), CAT], meo3: [tr('4 lá'), CAT], meo4: [tr('4 lá'), CAT],
};
const ART: Record<Kind, GlyphName> = {
  bom: 'bom', go: 'go', ep: 'ep', ne: 'ne', xin: 'xin', xao: 'xao', soi: 'soi', chan: 'chan',
  meo0: 'ga', meo1: 'vit', meo2: 'lon', meo3: 'trau', meo4: 'coc',
};
const doc = (k: Kind): CardDoc => ({ ...CARDS[k], icon: <Glyph n={ART[k]} />, tag: NOTES[k][0], note: NOTES[k][1] });
const DOCS = (Object.keys(CARDS) as Kind[]).map(doc);
const card = (k: Kind, key: number | string, onClick?: () => void, picked?: boolean) => (
  <Face key={key} icon={<Glyph n={ART[k]} />} title={CARDS[k].name} color={CARDS[k].color} info={doc(k)} onClick={onClick} picked={picked} />
);

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, deck, turn, owed, pending, favor, placing, seen, log, over, winner, alive } = state;
  const [picked, setPicked] = useState<number[]>([]);
  const [target, setTarget] = useState<number | null>(null);
  const places = spots(hands.length);
  const who = actor(state);
  useEffect(() => { setPicked([]); setTarget(null); }, [turn, hands[turn]?.length, favor]);
  useEffect(() => { if (log) feedback(over ? 'win' : 'step'); }, [log, over]);
  // Người thật còn lá Chặn thì máy không tự bấm Cho qua: người đó quyết.
  const canBlock = !!pending && hands.some((h, p) => !isBot(p) && h.includes('chan'));
  useBot(!over && isBot(who) && !canBlock, () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  // Số lá còn trên tay và trong nọc chỉ giảm dần, dùng làm khoá cho từng lần đánh.
  const left = hands.reduce((n, h) => n + h.length, 0) + deck.length;
  const laid = useLaid(
    !pending ? [] : [
      {
        key: `${left + pending.nopes}`,
        from: places[turn],
        node: <div className="heap-row">{Array.from({ length: pending.count }, (_, i) => card(pending.kind, i))}</div>,
      },
      ...(pending.nopes ? [{ key: `chan-${left}`, node: card('chan', 0) }] : []),
    ],
    !pending && !log && hands.every((h) => h.length === 8),
  );

  const hand = hands[turn]!;
  const kinds = picked.map((i) => hand[i]!);
  const kind = kinds[0];
  const needs = kinds.length > 1 || kind === 'xin';
  const usable = !!kind && kinds.every((k) => k === kind)
    && (kinds.length > 1 ? kinds.length <= 3 : ['ep', 'ne', 'xin', 'xao', 'soi'].includes(kind));
  const send = (t: number, want: Kind | null = null) => moves.play!(kind, kinds.length, t, want);

  return (
    <Table me={seatHere}
      seats={hands.map((h, p) => ({
        at: places[p]!,
        active: !over && p === who,
        content: (
          <>
            <p className="name">{seatName(p)}{isBot(p) && tr(' (máy)')} · {alive[p] ? tr('{0} lá', h.length) : '💥'}{winner === p && tr(' · Thắng!')}</p>
            {!over && own(p) && alive[p] && (
              <>
                {seatHere !== null && p !== favor && !(p === turn && favor === null && !pending && !placing) && (
                  <div className="face-row">{h.map((k, i) => card(k, i))}</div>
                )}
                {p === turn && favor === null && !pending && !placing && (
                  <Peek turnKey={turn}>
                    {seen && <p className="hint">{tr('Ba lá trên cùng, lá đầu rút trước')}</p>}
                    {seen && <div className="face-row">{seen.map((k, i) => card(k, i))}</div>}
                    <div className="face-row">
                      {h.map((k, i) => card(k, i, () => { setTarget(null); setPicked((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i])); }, picked.includes(i)))}
                    </div>
                    {usable && needs && target === null && (
                      <div className="row">
                        {hands.map((other, t) => t !== p && alive[t] && other.length > 0 && (
                          <button key={t} className="big small" onClick={() => (kinds.length === 3 ? setTarget(t) : send(t))}>→ {seatName(t)}</button>
                        ))}
                      </div>
                    )}
                    {usable && target !== null && (
                      <div className="face-row">
                        {(Object.keys(CARDS) as Kind[]).filter((k) => k !== 'bom').map((k) => card(k, k, () => send(target, k)))}
                      </div>
                    )}
                    <div className="row">
                      {usable && !needs && <button className="big small primary" onClick={() => send(-1)}>{tr('Đánh')}</button>}
                      <button className="big small" onClick={() => moves.draw!()}>{tr('Rút bài')}</button>
                    </div>
                  </Peek>
                )}
                {p === favor && (
                  <Peek turnKey={favor} label={tr('Chọn lá cho đi')}>
                    <div className="face-row">{h.map((k, i) => card(k, i, () => moves.give!(k)))}</div>
                  </Peek>
                )}
                {p === turn && placing && (
                  <div className="row">
                    <button className="big small" onClick={() => moves.place!(0)}>{tr('Trên cùng')}</button>
                    <button className="big small" onClick={() => moves.place!(Math.min(2, deck.length))}>{tr('Lá thứ 3')}</button>
                    <button className="big small" onClick={() => moves.place!()}>{tr('Đâu đó')}</button>
                    <button className="big small" onClick={() => moves.place!(deck.length)}>{tr('Dưới đáy')}</button>
                  </div>
                )}
                {pending && h.includes('chan') && <button className="big small" onClick={() => moves.nope!(p)}>{tr('✋ Chặn!')}</button>}
              </>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Chơi lại')}</button>}
          </>
        ),
      }))}>
      <Face icon={<Glyph n="back" />} title={tr('Nọc {0}', deck.length)} />
      {laid.length > 0 && <Heap items={laid} />}
      <GameLog lines={[log]} />
      <p className="hint">{over ? tr('Hết ván') : `${seatName(turn)}${owed > 1 ? tr(' còn {0} lượt', owed) : ''}`}</p>
      {pending && <button className="big small primary" onClick={() => moves.resolve!()}>{pending.nopes % 2 ? tr('Đành chịu') : tr('Cho qua')}</button>}
    </Table>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={BomHenGio} players={[2, 3, 4, 5]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
