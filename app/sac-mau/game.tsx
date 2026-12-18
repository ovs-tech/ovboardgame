'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/sac-mau/bot';
import { advance, track, type Said } from '../../lib/sac-mau/events';
import { SacMau } from '../../lib/sac-mau/game';
import { COLOR_NAMES, COLORS, colorOf, DRAW2, playable, REVERSE, SKIP, valueOf, WILD, WILD4, type State } from '../../lib/sac-mau/rules';
import { useBrain } from '../bot';
import { CardDocs, type CardDoc } from '../card-info';
import { Card } from '../cards';
import { Face, Peek } from '../peek';
import { still } from '../box-fx';
import { Heap, towards } from '../pile';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi người 7 lá. Đánh lá cùng màu hoặc cùng số, cùng hình với lá trên cùng. Hết bài trước thì thắng.'),
  tr('⊘ người sau mất lượt. ⇄ đổi chiều (2 người thì như mất lượt). +2: người sau rút 2 và mất lượt.'),
  tr('Lá đổi màu đánh lúc nào cũng được. Đổi màu +4 chỉ được đánh khi không còn lá nào đúng màu.'),
  tr('Không đánh được thì rút 1 lá; lá đó đánh được thì đánh luôn hoặc giữ lại.'),
  tr('Trước khi đánh còn 1 lá phải bấm "Còn một lá!". Quên mà bị bắt trước khi người sau đi thì rút 2.'),
];
const label = (c: number) => {
  const v = valueOf(c);
  const art = v === SKIP ? 'skip' : v === REVERSE ? 'reverse' : v === DRAW2 ? 'draw2' : v === WILD ? 'wild' : v === WILD4 ? 'wild4' : null;
  return art ? <Glyph n={art} /> : <span className="num">{v}</span>;
};
const paint = (c: number) => COLORS[colorOf(c) ?? -1] ?? '#d9d2e9';

const ACTIONS: Record<number, CardDoc> = {
  [SKIP]: { color: '#e5575b', icon: <Glyph n="skip" />, name: tr('Mất lượt'), tag: tr('8 lá'), note: tr('Người kế tiếp mất lượt. Chỉ đánh được khi cùng màu, hoặc lá trên cùng cũng là Mất lượt.') },
  [REVERSE]: { color: '#f2c53d', icon: <Glyph n="reverse" />, name: tr('Đổi chiều'), tag: tr('8 lá'), note: tr('Đảo chiều đi quanh bàn. Chơi 2 người thì người kia mất lượt.') },
  [DRAW2]: { color: '#4cae6c', icon: <Glyph n="draw2" />, name: tr('Rút hai'), tag: tr('8 lá'), note: tr('Người kế tiếp rút 2 lá và mất lượt.') },
  [WILD]: { icon: <Glyph n="wild" />, name: tr('Đổi màu'), tag: tr('4 lá'), color: '#d9d2e9', note: tr('Đánh lúc nào cũng được, rồi chọn màu đi tiếp.') },
  [WILD4]: { icon: <Glyph n="wild4" />, name: tr('Đổi màu +4'), tag: tr('4 lá'), color: '#d9d2e9', note: tr('Chọn màu đi tiếp, người kế tiếp rút 4 lá và mất lượt. Chỉ được đánh khi trên tay không còn lá nào đúng màu đang đi.') },
};
const DOCS: CardDoc[] = [
  { color: '#4d8fd6', icon: <span className="num">7</span>, name: tr('Lá số'), tag: tr('76 lá'), note: tr('Không có phép. Đánh khi cùng màu hoặc cùng số với lá trên cùng.') },
  ...Object.values(ACTIONS),
];
/** Công dụng của lá đang cầm, tô đúng màu của nó; lá số thì không cần dấu ?. */
const info = (c: number) => {
  const doc = ACTIONS[valueOf(c)];
  return doc && { ...doc, color: paint(c) };
};

/** Lá úp bay từ nọc về chỗ ngồi, từng lá một. */
function dealTo(deck: HTMLElement, seat: number, n: number, wait: number) {
  const [dx, dy] = towards(deck, document.querySelector(`[data-seat="${seat}"]`));
  for (let i = 0; i < n; i++) {
    const card = deck.appendChild(document.createElement('span'));
    card.className = 'flying-back';
    card.animate(
      [{ translate: '0 0' }, { translate: `${dx}px ${dy}px`, rotate: '20deg', scale: '.7' }],
      { duration: 400, delay: wait + i * 200, fill: 'both', easing: 'ease-in' },
    ).onfinish = () => { card.remove(); feedback('step'); };
  }
}

/** Nhãn ở chỗ ngồi: người này vừa làm gì. */
function Saying({ said }: { said: Said }) {
  if (said.kind === 'skip') return <p className="said">⊘ {tr('Mất lượt')}</p>;
  if (said.kind === 'draw') {
    const text = said.why === 'turn' ? tr('Rút {0} lá', said.n) : said.why === 'caught' ? tr('Bị bắt lỗi: rút {0}', said.n) : tr('Bị rút {0}, mất lượt', said.n);
    return <p className="said">{text}</p>;
  }
  return (
    <p className="said">
      {tr('Đánh')} <i style={{ background: paint(said.card) }}>{label(said.card)}</i>
      {valueOf(said.card) >= WILD && <> → <i style={{ background: COLORS[said.color] }} aria-label={COLOR_NAMES[said.color]} /></>}
    </p>
  );
}

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, pile, turn, over, winner, color, drawn, called, exposed } = state;
  const [wild, setWild] = useState<number | null>(null);
  const places = spots(hands.length);
  const top = pile[pile.length - 1]!;
  // Cập nhật ngay lúc vẽ, để lá mới hiện ra là đã biết ai ném.
  const [seen, setSeen] = useState(() => track(state));
  if (seen.state !== state) setSeen(advance(seen, state));
  const deck = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!still()) seen.draws.forEach((d) => dealTo(deck.current!, d.seat, d.n, d.after ? 700 : 0));
  }, [seen]);
  // Hai người: +2, +4, đổi chiều giữ nguyên lượt, nên cũng phải bỏ bảng chọn màu khi có lá mới được đánh.
  useEffect(() => setWild(null), [turn, pile.length]);
  // Tiếng "phạch" lúc lá đáp xuống, không phải lúc rời tay.
  useEffect(() => {
    if (pile.length < 2) return;
    const timer = setTimeout(() => feedback(over ? 'win' : 'step'), still() ? 0 : 550);
    return () => clearTimeout(timer);
  }, [top, over]); // eslint-disable-line react-hooks/exhaustive-deps
  useBrain(brain, state, moves, isBot);

  return (
    <Table me={seatHere}
      seats={hands.map((hand, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} lá{3}{4}', who(p), isBot(p) && tr(' (máy)'), hand.length, called[p] && tr(' · đã hô'), winner === p && tr(' · Thắng!'))}</p>
            {seen.said[p] && <Saying key={JSON.stringify(seen.said[p])} said={seen.said[p]!} />}
            {!over && !own(p) && <div className="fan tiny" aria-hidden>{hand.slice(0, 10).map((_, i) => <Card key={i} card={null} />)}</div>}
            {!over && own(p) && (seatHere !== null || p === turn) && (
              <Peek turnKey={turn}>
                {wild === null ? (
                  <div className="face-row">
                    {[...hand].sort((a, b) => a - b).map((c) => (
                      <Face key={c} icon={label(c)} color={paint(c)} info={info(c)} picked={c === drawn}
                        onClick={p === turn && playable(state, c) ? () => (valueOf(c) >= WILD ? setWild(c) : moves.play!(c)) : undefined} />
                    ))}
                  </div>
                ) : (
                  <div className="row">
                    {COLORS.map((c, i) => <button key={c} className="big small" style={{ background: c }} onClick={() => moves.play!(wild, i)}>{COLOR_NAMES[i]}</button>)}
                  </div>
                )}
                {p === turn && (
                  <div className="row">
                    {drawn === null
                      ? <button className="big small" onClick={() => moves.draw!()}>{tr('Rút bài')}</button>
                      : <button className="big small" onClick={() => moves.keep!()}>{tr('Giữ lại')}</button>}
                  </div>
                )}
              </Peek>
            )}
            {!over && own(p) && !called[p] && hand.length <= 2 && (
              <button className="big small primary" onClick={() => moves.shout!(p)}>{tr('Còn một lá!')}</button>
            )}
            {!over && exposed !== null && exposed !== p && own(p) && (
              <button className="link" onClick={() => moves.catchOut!()}>{tr('Bắt lỗi {0}', who(exposed))}</button>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Chia bài')}</button>}
          </>
        ),
      }))}>
      <div className="piles">
        <div className="deck-back" ref={deck} role="img" aria-label={tr('Nọc bài')} />
        <Heap items={pile.map((c) => ({
          key: `${c}`,
          seat: seen.by[c],
          node: <span className="pip-card"><span className="pip" aria-hidden>{label(c)}</span><Face icon={label(c)} color={paint(c)} info={info(c)} /></span>,
        }))} />
      </div>
      <p className="hint" style={{ color: COLORS[color] }}>{tr('Màu đang đi: {0} {1}', COLOR_NAMES[color], state.dir > 0 ? '↻' : '↺')}</p>
    </Table>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={SacMau} players={[2, 3, 4, 5, 6]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
