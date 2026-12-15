'use client';
// Trừ yêu: số liệu của ai nằm ở chỗ người đó, nút đổ xúc xắc xoay về người đang phải làm.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { feedback, unlockAudio } from '../../lib/feedback';
import { who } from '../../lib/names';
import { actor, bot } from '../../lib/tru-yeu/bot';
import { BOSSES, HEROES, ITEMS, KINDS, REGIONS } from '../../lib/tru-yeu/data';
import { TruYeu } from '../../lib/tru-yeu/game';
import {
  alive, attacksOf, BUY, canGive, canTake, canTrade, extraHp, GATE, hero, HP, LEVEL, regionOf, SIDE, specialOf, type Gear, type State,
} from '../../lib/tru-yeu/rules';
import { useBot } from '../bot';
import { Glyph } from '../card-art';
import { CardAsk, CardDocs, type CardDoc } from '../card-info';
import { GameLog } from '../log';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';
import { HERO_ART, Pic } from './art';

const RULES = [
  'Cả đội cùng thắng cùng thua. Chọn một trùm, mỗi người một nhân vật, một lối đánh và một sở trường.',
  'Đường: đi qua bốn vùng. Mỗi ô mở một lá chuyện, người kể chuyện đọc cho cả đội. Vai người kể đổi sau mỗi ô.',
  'Lối rẽ: ở ô 2 và ô 4, mỗi người tự chọn đi tiếp hay rẽ sang đánh quái lấy vàng. Người đi tiếp đứng chờ.',
  'Ải gác: cuối ba vùng đầu cả đội cùng đánh hoặc cùng vượt ải. Cuối vùng thứ tư là trùm.',
  'Đánh: nhiều người thì đổ d20 xem ai trước, rồi lần lượt theo vòng. Chọn một đòn, đổ d20 đạt số trên đòn là trúng.',
  'Đòn tự nghĩ: nói cách bạn đánh rồi đổ. Từ 8 mất 1 máu, từ 14 mất 2, đổ 19 thêm 1 vàng, đổ 20 mất 3 và choáng.',
  'Đổ 20 với đòn trúng được thêm 1 sát thương. Quái choáng thì không phản đòn, còn không người kể đổ d10 cho quái đánh trả.',
  'Sở trường thay cho một đòn, mỗi vùng dùng một lần.',
  `Vàng: ${BUY} vàng mua một bảo vật (rút 3 chọn 1). ${LEVEL} vàng lên cấp 2: đòn mạnh hơn, hồi đầy ${HP} máu. Không mua hay lên cấp giữa trận. Cho nhau vàng và đồ thì lúc nào cũng được.`,
  'Bảo vật: cầm sẵn trước khi đổ, mỗi lượt một món. Có tác dụng rồi thì úp lại tới khi sang vùng mới.',
  'Hết máu: đổi hết vàng lấy 5 máu, không có vàng thì đồng đội góp 1. Giữa trận thì đứng ngoài tới hết trận. Cả đội ngã trước ải gác hoặc trùm là thua.',
];

const gearDoc = (id: number): CardDoc => {
  const g = ITEMS[id]!;
  return { name: g.name, note: g.note, tag: g.block ? 'đỡ đòn' : 'thêm sát thương', group: 'Bảo vật', color: g.block ? '#8fc4ee' : '#f5d372', icon: <Glyph n={g.block ? 'khien' : 'kiem'} /> };
};
const specialDocs = HEROES.flatMap((h, i) => h.specials.map((s): CardDoc =>
  ({ name: s.name, note: s.note, tag: `${h.name}, mỗi vùng một lần`, group: 'Sở trường', color: h.color, icon: <Pic n={HERO_ART[i]!} /> })));
const DOCS = [...ITEMS.map((_, i) => gearDoc(i)), ...specialDocs];

/** Xúc xắc đang lăn thì giữ nguyên bàn cũ, lăn xong mới lộ kết quả. */
function useSettled(state: State) {
  const [shown, setShown] = useState(state);
  const tumbling = !!state.dice && state.dice.seq !== shown.dice?.seq;
  useEffect(() => {
    if (!tumbling) { setShown(state); return; }
    feedback('rattle');
    const timer = setTimeout(() => { setShown(state); feedback('step'); }, 900);
    return () => clearTimeout(timer);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return { s: tumbling ? shown : state, tumbling };
}

function DieFace({ sides, value }: { sides: number; value: number | string }) {
  return (
    <svg viewBox="0 0 60 60" className="ty-die" aria-hidden>
      {sides === 20
        ? <><path d="M30 2L55 16V44L30 58L5 44V16Z" /><path d="M30 13L47 42H13ZM30 2V13M55 16L47 42M5 16L13 42M30 58L13 42M30 58L47 42M5 16L30 13L55 16" fill="none" /></>
        : <><path d="M30 2L56 26L30 58L4 26Z" /><path d="M30 2L43 34L30 42L17 34ZM4 26L17 34M56 26L43 34M30 42V58" fill="none" /></>}
      <text x="30" y={sides === 20 ? 37 : 32}>{value}</text>
    </svg>
  );
}

/** Giữ để lắc, thả để đổ. */
function ThrowButton({ sides, label, onThrow }: { sides: number; label: string; onThrow: () => void }) {
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    if (!shaking) return;
    const timer = setInterval(() => feedback('rattle'), 90);
    return () => clearInterval(timer);
  }, [shaking]);
  return (
    <button className={shaking ? 'ty-throw shaking' : 'ty-throw'}
      onPointerDown={() => { unlockAudio(); setShaking(true); }}
      onPointerLeave={() => setShaking(false)}
      onPointerCancel={() => setShaking(false)}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => { setShaking(false); onThrow(); }}>
      <DieFace sides={sides} value={`d${sides}`} />
      <span>{label}<small>Giữ để lắc, thả để đổ</small></span>
    </button>
  );
}

function Hearts({ hp, max }: { hp: number; max: number }) {
  return <span className="ty-bar" role="img" aria-label={`Máu ${hp}/${max}`}><i style={{ width: `${(hp / max) * 100}%` }} /><b>{hp}/{max}</b></span>;
}

/** Bảng phủ giữa màn, xoay về phía người mở. */
function Sheet({ title, angle, onClose, children }: { title: string; angle: number; onClose: () => void; children: ReactNode }) {
  return createPortal(
    <div className="ty-sheet-back" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="ty-sheet" style={{ rotate: `${angle}deg` }} onClick={(e) => e.stopPropagation()}>
        <header><h3>{title}</h3><button className="chip-btn" onClick={onClose}>Đóng</button></header>
        {children}
      </div>
    </div>,
    document.body,
  );
}

const gearRow = (g: Gear, i: number, actions: ReactNode) => (
  <li key={`${g.id}-${i}`} className={g.used ? 'used' : ''}>
    <Glyph n={ITEMS[g.id]!.block ? 'khien' : 'kiem'} />
    <span>{ITEMS[g.id]!.name}{g.used && ' (đã úp)'}<small>{ITEMS[g.id]!.note}</small></span>
    {actions}
  </li>
);

/** Túi đồ: xem bảo vật, mua, lên cấp, cho đồng đội. */
function Bag({ s, seat, moves, angle }: { s: State; seat: number; moves: Moves; angle: number }) {
  const [open, setOpen] = useState(false);
  const p = s.players[seat]!;
  const offer = s.offer?.seat === seat ? s.offer : null;
  const trade = canTrade(s, seat);
  const give = canGive(s, seat);
  const mates = alive(s).filter((q) => q !== seat);
  return (
    <>
      <button className="chip-btn" onClick={() => setOpen(true)}>{offer ? 'Chọn đồ mua' : `Túi đồ (${p.items.length})`}</button>
      {open && (
        <Sheet title={`Túi của ${hero(p).name}`} angle={angle} onClose={() => setOpen(false)}>
          <p className="hint">{p.gold} vàng · tay nải có {p.pack}</p>
          {offer ? (
            <>
              <p>Chọn một món mang về:</p>
              <ul className="ty-items">
                {offer.cards.map((id, i) => gearRow({ id, used: false }, i, <button className="chip-btn" onClick={() => moves.take!(seat, i)}>Lấy</button>))}
              </ul>
            </>
          ) : (
            <>
              <div className="face-row">
                <button className="chip-btn" disabled={!trade || !!s.offer || p.gold < BUY || !s.pool.length} onClick={() => moves.buy!(seat)}>Mua bảo vật ({BUY} vàng)</button>
                {p.level === 1 && <button className="chip-btn" disabled={!trade || p.gold < LEVEL} onClick={() => moves.levelUp!(seat)}>Lên cấp 2 ({LEVEL} vàng)</button>}
              </div>
              {mates.length > 0 && (
                <div className="face-row">
                  {mates.map((q) => <button key={q} className="chip-btn" disabled={!give || p.gold < 1} onClick={() => moves.giveGold!(seat, q)}>Cho {hero(s.players[q]!).name} 1 vàng</button>)}
                </div>
              )}
              <ul className="ty-items">
                {p.items.map((g, i) => gearRow(g, i, give && mates.length > 0 && (
                  <select value="" aria-label={`Đưa ${ITEMS[g.id]!.name} cho ai`} onChange={(e) => e.target.value && moves.giveItem!(seat, i, Number(e.target.value))}>
                    <option value="">Đưa cho…</option>
                    {mates.map((q) => <option key={q} value={q}>{hero(s.players[q]!).name}</option>)}
                  </select>
                )))}
              </ul>
              {!p.items.length && <p className="hint">Chưa có bảo vật.</p>}
              {!trade && <p className="hint">Đang đánh thì không mua hay lên cấp được.</p>}
            </>
          )}
        </Sheet>
      )}
    </>
  );
}

function HeroPick({ s, moves }: { s: State; moves: Moves }) {
  const [index, setIndex] = useState<number | null>(null);
  const [style, setStyle] = useState(0);
  const [spec, setSpec] = useState(0);
  useEffect(() => setIndex(null), [s.turn]);
  const h = index === null || !canTake(s, index) ? null : HEROES[index]!;
  return (
    <>
      <div className="ty-picks">
        {HEROES.map((x, i) => (
          <button key={x.name} className="ty-pick" style={{ '--tint': x.color } as CSSProperties} disabled={!canTake(s, i)} aria-pressed={index === i} onClick={() => setIndex(i)}>
            <Pic n={HERO_ART[i]!} /><b>{x.name}</b><small>{x.role}</small>
          </button>
        ))}
      </div>
      {h && (
        <>
          <div className="face-row">
            {h.styles.map((x, i) => <button key={x.name} className="chip-btn" aria-pressed={style === i} onClick={() => setStyle(i)}>{x.name}</button>)}
          </div>
          <p className="hint">{h.styles[style]!.attacks.map((a) => `${a.name} (${a.creative ? 'tự nghĩ' : `${a.need}+, ${a.dmg} máu`})`).join(' · ')}</p>
          <div className="face-row">
            {h.specials.map((x, i) => <button key={x.name} className="chip-btn" aria-pressed={spec === i} onClick={() => setSpec(i)}>{x.name}</button>)}
          </div>
          <p className="hint">Sở trường: {h.specials[spec]!.note}</p>
          <button className="big small" onClick={() => moves.pickHero!(index, style, spec)}>Nhận vai {h.name}</button>
        </>
      )}
    </>
  );
}

/** Đường đi của vùng hiện tại, ai đang đứng đâu. */
function Trail({ s }: { s: State }) {
  const side = s.phase !== 'result' && s.fight?.where === 'side' ? s.fight.who : [];
  const token = (p: number) => <i key={p} style={{ background: hero(s.players[p]!).color }} title={hero(s.players[p]!).name} />;
  return (
    <div className="ty-trail" style={{ '--land': regionOf(s).color } as CSSProperties}>
      <p className="status">{regionOf(s).name} <small>vùng {s.region + 1}/4 · trùm {BOSSES[s.boss]!.name}</small></p>
      <ol>
        {Array.from({ length: GATE + 1 }, (_, i) => (
          <li key={i} className={i === s.space ? 'here' : i < s.space ? 'done' : ''}>
            <span className="ty-space">{i === GATE ? (s.region === 3 ? 'Trùm' : 'Ải') : i + 1}</span>
            <span className="ty-tokens">{i === s.space && alive(s).filter((p) => !side.includes(p)).map(token)}</span>
            {SIDE.includes(i) && <span className="ty-side">quái<span className="ty-tokens">{i === s.space && side.map(token)}</span></span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Lá đang mở giữa bàn: chuyện, quái hoặc kết cục. */
function Scene({ s }: { s: State }) {
  const f = s.fight;
  if (s.phase === 'result' || s.phase === 'end') {
    return (
      <article className="ty-card">
        {s.over ? <h3>{s.win ? 'Trừ được yêu!' : 'Cả đội thua'}</h3> : s.card && <h3>{s.card.title}</h3>}
        {s.result.map((line, i) => <p key={i}>{line}</p>)}
      </article>
    );
  }
  if (f) {
    const m = f.monster;
    let from = 1;
    return (
      <article className="ty-card">
        <header><Pic n={m.art} className="ty-portrait" /><div><h3>{m.name}</h3><Hearts hp={f.hp} max={m.hp + extraHp(f.where, f.joined)} /></div></header>
        <p>{m.story}</p>
        <ul className="ty-blows">
          {m.hits.map((h) => { const range = `${from}–${h.upTo}`; from = h.upTo + 1; return <li key={h.upTo}><b>{range}</b> {h.name}{h.dmg ? `, mất ${h.dmg}` : ''}</li>; })}
        </ul>
        <p className="hint">
          {m.weak && `Yếu trước đòn ${KINDS[m.weak]} (+1). `}{m.tough && `Lì đòn ${KINDS[m.tough]} (−1). `}
          {f.where !== 'boss' && `Thưởng ${m.gold} vàng${m.item ? ' và một bảo vật' : ''}.`}
        </p>
        {s.result.map((line, i) => <p key={i}><b>{line}</b></p>)}
      </article>
    );
  }
  if (!s.card) return null;
  return (
    <article className="ty-card">
      <h3>{s.card.title}</h3>
      <p>{s.card.story}</p>
      <p className="hint">{s.card.ask}</p>
      {s.result.map((line, i) => <p key={i} className="hint">{line}</p>)}
    </article>
  );
}

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { s, tumbling } = useSettled(state);
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const places = spots(s.players.length);
  // Ghế ở cạnh trên đọc ngược.
  const angle = (p: number) => (seatHere === null && places[p]!.startsWith('t') ? 180 : 0);
  const turn = s.turn;
  const started = s.phase !== 'boss' && s.phase !== 'hero';
  const f = s.fight;
  const botNow = actor(s, isBot);
  // Đọc xong kết cục là người bấm, máy không tự lướt qua.
  useBot(!tumbling && botNow !== null && s.phase !== 'result', () => {
    const [move, ...args] = bot(s, botNow!);
    moves[move]!(...args);
  }, s);
  useEffect(() => { if (s.over) feedback('win'); }, [s.over]);

  const mine = own(turn);
  const nameOf = (seat: number) => (s.players[seat]!.hero < 0 ? who(seat) : `${who(seat)} (${hero(s.players[seat]!).name})`);
  const sides = s.phase === 'counter' || (s.phase === 'story' && s.card?.kind === 'dm') ? 10 : 20;
  const throwLabel = s.phase === 'first' ? 'Đổ xem ai ra tay trước'
    : s.phase === 'counter' ? `Đổ cho ${f!.monster.name} đánh trả`
    : sides === 10 ? 'Đổ xem chuyện gì xảy ra' : 'Đổ xúc xắc';
  const thrown = s.phase === 'first' || s.phase === 'counter' || (s.phase === 'story' && s.card?.kind !== 'choice')
    || (s.phase === 'attack' && f!.pick !== null);

  let actions: ReactNode = null;
  if (mine && !tumbling) {
    if (s.phase === 'boss') {
      actions = (
        <div className="ty-picks">
          {BOSSES.map((b, i) => (
            <button key={b.name} className="ty-pick" style={{ '--tint': REGIONS[b.region]!.color } as CSSProperties} onClick={() => moves.choose!(i)}>
              <Pic n={b.art} /><b>{b.name}</b><small>{b.intro}</small>
            </button>
          ))}
        </div>
      );
    } else if (s.phase === 'hero') actions = <HeroPick s={s} moves={moves} />;
    else if (s.phase === 'story' && s.card?.kind === 'choice') {
      actions = (
        <div className="face-row">
          {s.card.options.map((o, i) => <button key={o.label} className="big small" onClick={() => moves.choose!(i)}>{o.label}</button>)}
        </div>
      );
    } else if (s.phase === 'attack') {
      const p = s.players[turn]!;
      const sp = specialOf(p);
      actions = (
        <>
          <div className="ty-attacks">
            {attacksOf(p).map((a, i) => (
              <button key={a.name} className="chip-btn" aria-pressed={f!.pick === i} onClick={() => moves.declare!(i)}>
                <b>{a.name}</b>
                <small>{KINDS[a.kind]} · {a.creative ? 'càng cao càng mạnh' : `${a.need - p.level + 1}+ · ${a.dmg + p.level - 1} máu${a.stun ? ' · choáng' : ''}`}</small>
              </button>
            ))}
            <span className="card-wrap ty-special">
              <button className="chip-btn" disabled={p.spent} onClick={() => moves.special!()}>
                <b>{sp.name}</b><small>{p.spent ? 'đã dùng ở vùng này' : 'sở trường, không cần đổ'}</small>
              </button>
              <CardAsk doc={specialDocs.find((d) => d.name === sp.name)!} />
            </span>
          </div>
          {p.items.some((g) => !g.used) && (
            <div className="face-row">
              {p.items.map((g, i) => !g.used && (
                <span className="card-wrap" key={g.id}>
                  <button className="chip-btn" aria-pressed={f!.ready === i} onClick={() => moves.ready!(turn, i)}>Cầm {ITEMS[g.id]!.name}</button>
                  <CardAsk doc={gearDoc(g.id)} />
                </span>
              ))}
            </div>
          )}
          {attacksOf(p)[f!.pick ?? -1]?.creative && <p className="hint">Nói to cách bạn đánh (trong tay nải có {p.pack}), rồi đổ.</p>}
        </>
      );
    }
  }
  const dice = tumbling ? state.dice : s.dice;

  return (
    <Table me={seatHere} className="ty-table"
      seats={s.players.map((p, i) => ({
        at: places[i]!,
        active: !s.over && (s.phase === 'path' ? !p.dead && s.paths[i] === null : i === turn),
        color: p.hero < 0 ? undefined : hero(p).color,
        content: (
          <>
            <p className="name">{who(i)}{isBot(i) && ' (máy)'}{p.hero >= 0 && ` · ${hero(p).name}`}{p.level === 2 && ' ★'}</p>
            {started && (
              <>
                <Hearts hp={p.hp} max={HP} />
                <p className="hint">
                  {p.dead ? 'Đã gục' : `${p.gold} vàng`}{i === s.teller && ' · người kể'}
                  {s.phase === 'path' && s.paths[i] !== null && (s.paths[i] ? ' · rẽ đánh quái' : ' · đi tiếp')}
                </p>
                {own(i) && !p.dead && !s.over && (
                  <div className="face-row">
                    {s.phase === 'path' && s.paths[i] === null && (
                      <>
                        <button className="big small" onClick={() => moves.go!(i, false)}>Đi tiếp</button>
                        <button className="big small ty-danger" onClick={() => moves.go!(i, true)}>Đánh quái</button>
                      </>
                    )}
                    <Bag s={s} seat={i} moves={moves} angle={angle(i)} />
                  </div>
                )}
              </>
            )}
          </>
        ),
      }))}>
      <GameLog lines={[s.log]} />
      <div className="ty-col">
      {started && <Trail s={s} />}
      {s.phase === 'boss' && <p className="status">{who(turn)} chọn trùm cho cả đội</p>}
      {s.phase === 'hero' && <p className="status">{who(turn)} chọn nhân vật để trừ {BOSSES[s.boss]!.name}</p>}
      {started && <Scene s={s} />}
      </div>
      <div className="ty-col">
      {dice && (
        <div className={tumbling ? 'ty-rolled tumbling' : 'ty-rolled'} key={state.dice!.seq} role="status">
          <DieFace sides={dice.sides} value={tumbling ? '?' : dice.value} />
        </div>
      )}
      {s.phase === 'path' && <p className="status">Mỗi người tự chọn ở chỗ mình: đi tiếp hay rẽ đánh quái</p>}
      {s.phase === 'result' && !tumbling && <button className="big small" onClick={() => moves.proceed!()}>Đi tiếp</button>}
      {s.over && (seatHere === null || seatHere === 0) && <button className="big small" onClick={rematch}>Ván mới</button>}
      {!s.over && s.phase !== 'result' && s.phase !== 'path' && !tumbling && (
        <div className="ty-actions" style={{ rotate: `${angle(turn)}deg` }}>
          <p className="hint">
            {mine ? `Tới ${nameOf(turn)}` : `Đợi ${nameOf(turn)}${isBot(turn) ? ' (máy)' : ''}`}
            {s.phase === 'counter' && ', người kể cầm xúc xắc của quái'}
            {s.phase === 'first' && f!.who.filter((q) => f!.initiative[q] !== null).map((q) => ` · ${hero(s.players[q]!).name} đổ ${f!.initiative[q]}`)}
          </p>
          {actions}
          {mine && thrown && <ThrowButton sides={sides} label={throwLabel} onThrow={() => moves.roll!()} />}
        </div>
      )}
      </div>
    </Table>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={TruYeu} players={[2, 3, 4]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
