'use client';

import { t, tr } from '../../lib/i18n';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useContext } from 'react';
import { botSeat } from '../../lib/bot';
import { brain } from '../../lib/ca-ngua/bot';
import { modeOf } from '../../lib/controls/controls';
import { stepToward } from '../../lib/ca-ngua/anim';
import { CaNgua, CaNguaRoom, toState, type G } from '../../lib/ca-ngua/game';
import { current, DEFAULTS, legalMoves, type Options, type State } from '../../lib/ca-ngua/rules';
import { feedback } from '../../lib/feedback';
import { decodeHouse } from '../../lib/share/house';
import { addCaNgua, addPlay, saveRecords } from '../../lib/share/records';
import { useLocalMatch } from '../../lib/use-local-match';
import { useSeatNames } from '../../lib/use-seat-names';
import { RoomScreen, useRoom, type Meta } from '../net';
import type { Moves } from '../shell';
import { botsOf, TurnBanner, useBrain } from '../bot';
import { BoxBack, Chips, Frame } from '../box';
import { ModeIcon } from '../controls';
import { DiceCup, useThrow } from '../dice';
import { namesItem, NamesDialog } from '../names-menu';
import { gameInfo, saveKey } from '../games';
import { useFinish } from '../report';
import { LuotContext } from '../session-report';
import { addRound, clearRounds, type Round } from '../../lib/result/session';
import { Table, type Spot } from '../table';
import { Board, colorName, COLORS, NAMES } from './board';
import { Invite } from './invite';
import { GameReport, KickSplash, useKick } from './report';
import { HouseRules, rulesText, useSettings } from './settings';

/** table: bốn góc; sides: ngồi hai bên máy; remote: điều khiển bằng nút (laptop, TV). */
type Layout = 'table' | 'sides' | 'remote';

function useLandscape() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = matchMedia('(orientation: landscape)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

/** Vị trí đang hiển thị, đuổi theo vị trí thật từng ô một. */
function useHorses(target: number[][] | undefined) {
  const [shown, setShown] = useState(target);
  const step = shown && target ? stepToward(shown, target) : null;
  useEffect(() => {
    // Lần đầu (mở ván, tải lại trang) đặt thẳng vào chỗ.
    if (!shown || !target) return setShown(target);
    if (!step) return;
    const timer = setTimeout(() => {
      setShown(step.horses);
      feedback(step.kicked ? 'kick' : 'step');
    }, step.kicked ? 250 : 160);
    return () => clearTimeout(timer);
  });
  /** Người chơi tự đặt ngựa thì không diễn lại quãng đường. */
  const place = (color: number, horse: number, to: number) =>
    setShown((all) => all?.map((h, c) => h.map((p, i) => (c === color && i === horse ? to : p))));
  /** Đi lại: đặt thẳng về chỗ cũ, không diễn lại. */
  const reset = () => setShown(undefined);
  return { horses: shown ?? target, moving: step !== null, place, reset };
}

/** Bàn của máy này khi chơi trong phòng. */
interface Net {
  G: G;
  moves: Moves;
  meta: Meta;
  seat: number;
  count: number; // cả ghế máy
  bots: number;
}

export function Game() {
  const { room, open, leave } = useRoom('ca-ngua');
  const [{ autoMove: _, ...options }] = useSettings();
  if (room === undefined) return null;
  if (!room) return <Play onRoom={(devices, bots) => open(devices - bots, bots)} />;
  return (
    // Luật trong phòng là luật nhà của máy chủ phòng.
    <RoomScreen game={CaNguaRoom} setupData={options} rules={rulesText(options)} room={room} leave={leave}
      guests={Array.from({ length: room.devices - 1 }, (_, i) => tr('Người {0}', i + 2))}>
      {(G, moves, meta) => <Play net={{ G, moves, meta, seat: room.seat, count: room.devices + room.bots, bots: room.bots }} />}
    </RoomScreen>
  );
}

/** `net`: đang ở trong phòng, bàn và nước đi lấy từ đó thay cho ván lưu trong máy. */
function Play({ net, onRoom }: { net?: Net; onRoom?: (players: number, bots: number) => void }) {
  // Trong phòng không đụng tới ván một máy đang lưu.
  const local = useLocalMatch(CaNgua, net ? 'ovbg.ca-ngua.phong' : saveKey('ca-ngua'));
  const { start } = local;
  const seatNames = useSeatNames(saveKey('ca-ngua'), net ? null : local.match);
  const [naming, setNaming] = useState(false);
  const match = net ? { id: 'phong', numPlayers: net.count, setupData: { bots: net.bots } } : local.match;
  const bgio = net ? { G: net.G, ctx: { currentPlayer: String(net.meta.turn) }, _stateID: net.meta.version } : local.state;
  const netMoves = net?.moves;
  const client = useMemo(() => (netMoves ? { moves: netMoves } : local.client), [netMoves, local.client]);
  const [settings, setSettings] = useSettings();
  const { autoMove, ...options } = settings;
  const state = bgio && toState(bgio.G, bgio.ctx);
  const version = bgio?._stateID;

  const { horses, moving, place, reset } = useHorses(state?.horses);
  const { spin, rolling, throwDice } = useThrow();
  const faces = useRef<number[][]>([]); // mỗi người giữ mặt xúc xắc của mình
  const room = useContext(LuotContext)?.table ?? ''; // trong phòng là mã phòng
  const splash = useKick(state?.stats, !!state && !moving);
  // Đang diễn cú đá thì máy cũng đứng chờ.
  const busy = moving || rolling || !!splash.kick;
  const isBot = (seat: number) => !!match && botSeat(seat, match.numPlayers, botsOf(match));
  const botTurn = !!state && state.winner === null && isBot(state.turn);
  const away = !!net && !!state && net.seat !== state.turn; // lượt của máy khác
  // Máy đổ và chọn ngựa; không có nước nào thì phần tự bỏ lượt bên dưới lo.
  // Trong phòng chỉ máy chủ đi thay máy; máy khách chỉ xem.
  useBrain<State | null>((s, is) => (s ? brain(s, is) : null), state ?? null, client?.moves ?? {}, isBot,
    busy || (!!net && net.seat !== 0),
    ([move, ...args]) => (move === 'rollDie' ? throwDice(() => client!.moves.rollDie!()) : client!.moves[move]!(...args)));
  const [hidden, setHidden] = useState(false); // đã gấp biên bản lại
  const [invite, setInvite] = useState<Options | null>(null);
  useEffect(() => setInvite(decodeHouse(new URLSearchParams(location.search).get('luat'))), []);
  useEffect(() => { setHidden(false); splash.reset(); }, [match?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const winner = state?.winner ?? null;
  // Trong phòng, ván mới không đổi match.id: thấy hết người thắng là dọn lại.
  useEffect(() => { if (net && winner === null) { setHidden(false); splash.reset(); reset(); } }, [winner]); // eslint-disable-line react-hooks/exhaustive-deps
  useFinish(state ? winner !== null : undefined, () => {
    const round: Round = {
      names: state!.players.map((c) => colorName(state!.players, c)),
      winners: [state!.players.indexOf(state!.winner!)],
      points: null,
    };
    addRound('ca-ngua', room, round);
    if (net) return saveRecords((r) => addPlay(r, 'ca-ngua'));
    const kicks = state!.stats?.kicks ?? [];
    const top = state!.players.reduce((best, c) => ((kicks[c] ?? 0) > (kicks[best] ?? 0) ? c : best));
    saveRecords((r) => addCaNgua(addPlay(r, 'ca-ngua'), Date.now() - Number(match!.id), NAMES[top], kicks[top] ?? 0));
  });
  useEffect(() => {
    if (winner !== null && !moving) feedback('win');
  }, [winner, moving]);

  const layout = (match?.setupData as { layout?: Layout } | undefined)?.layout ?? 'table';
  const [layoutChoice, setLayoutChoice] = useState<Layout>('table');
  const landscape = useLandscape();
  const router = useRouter();
  const moves = state ? legalMoves(state) : [];
  const [cursor, setCursor] = useState(0);
  useEffect(() => setCursor(0), [version]);
  const selected = moves.length ? moves[cursor % moves.length]!.horse : undefined;
  const canRoll = !!state && state.dice === null && state.winner === null && !busy && !away;
  const canPick = !!state && !busy && !botTurn && !away && moves.length > 0;
  const cycle = (by: number) => setCursor((n) => (n + by + moves.length) % (moves.length || 1));
  const roll = () => throwDice(() => client!.moves.rollDie!());
  const ok = () => {
    if (canRoll && !botTurn) roll();
    else if (canPick) client!.moves.moveHorse!(selected!);
  };

  // Bàn phím / điều khiển TV.
  useEffect(() => {
    if (!match || layout !== 'remote') return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'ArrowLeft') cycle(-1);
      else if (e.key === 'ArrowRight') cycle(1);
      else if (e.key === 'Enter' || e.key === ' ') ok();
      else if (e.key === 'Escape') router.push('/');
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  // Không có nước thì tự bỏ lượt. Chỉ một nước thì tự đi nếu cài đặt bật, không thì chờ chạm.
  useEffect(() => {
    if (!client || !state || state.dice === null || busy) return;
    if (moves.length > 1 || (moves.length === 1 && (!autoMove || botTurn))) return;
    const timer = setTimeout(
      () => (moves.length ? client.moves.moveHorse!(moves[0]!.horse) : client.moves.skip!()),
      moves.length ? 600 : 1100,
    );
    return () => clearTimeout(timer);
    // state được dựng lại mỗi lần render; version mới là thứ đổi khi có nước đi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, version, busy, autoMove]);

  if (match === undefined || (match && !bgio)) return null;

  // Mở từ link người khác gửi: hỏi trước khi đổi luật của mình.
  const answer = (house: Options | null) => {
    if (house) {
      if (match && !confirm(tr('Bỏ ván đang chơi?'))) return;
      setSettings({ ...settings, ...house });
      start(null);
    }
    history.replaceState(null, '', location.pathname);
    setInvite(null);
  };
  const inviteSheet = invite && (
    <Invite options={invite} onAccept={() => answer(invite)} onStandard={() => answer(DEFAULTS)} onClose={() => answer(null)} />
  );

  if (!match || !bgio || !client || !state) {
    return (
      <>
      {inviteSheet}
      <BoxBack info={gameInfo('ca-ngua')} players={[2, 3, 4]} how={rulesText(options)}
        house={<HouseRules settings={settings} onChange={setSettings} />}
        onRoom={onRoom} roomBots
        mode={(humans) => (
            <Chips label={tr('Kiểu chơi (tự chọn theo số người)')} value={layoutChoice} onChange={setLayoutChoice}
              options={(['table', ...(humans > 1 && landscape ? ['sides'] : []), 'remote'] as Layout[]).map((value) => {
                const mode = modeOf('ca-ngua', { humans, layout: value });
                return [t(`mode.${mode}`), value, <ModeIcon key={mode} mode={mode} />];
              })} />
        )}
        onOpen={({ players, bots }) => { clearRounds('ca-ngua', ''); start(players, { ...options, bots, layout: layoutChoice }); }} />
      </>
    );
  }

  const color = current(state);
  const last = state.dice ?? bgio.G.lastDice;
  // Sau khi đi, lượt đã đổi nên chỉ ghi mặt xúc xắc khi lượt còn đang cầm nó.
  if (state.dice) faces.current[color] = state.dice;
  else if (rolling && last) faces.current[color] = last;
  const remote = layout === 'remote';
  const status =
    rolling ? tr('Đang đổ…')
    : botTurn ? tr('Máy đang đi…')
    : away ? tr('Đang đi…')
    : state.dice === null ? (remote ? tr('Bấm OK để đổ') : tr('Giữ để lắc, thả để đổ'))
    : moves.length === 0 ? tr('Không đi được')
    : moves.length === 1 && autoMove ? tr('Đang đi…')
    : remote ? tr('Chọn ngựa để đi') : tr('Kéo ngựa tới ô của nó');

  const winnerSeat = state.winner === null ? -1 : state.players.indexOf(state.winner);
  const solo = botsOf(match) === match.numPlayers - 1 && !remote;
  const over = state.winner !== null;
  // Trong phòng chỉ máy chủ phòng mở ván mới.
  const rematch = net ? (net.seat === 0 ? () => net.moves.redeal!() : undefined) : () => start(match.numPlayers, match.setupData);
  const cup = (c: number, mine: boolean) => (
    <DiceCup values={faces.current[c] ?? Array<number>(state.options.dice).fill(c + 1)} spin={mine ? spin : 0}
      enabled={mine && canRoll && !botTurn} onThrow={roll} />
  );
  const winButton = over && rematch && (
    <button className="primary-btn" onClick={rematch}>{tr('{0} thắng! Chơi lại', colorName(state.players, state.winner!))}</button>
  );
  const board = (
    <Board state={state} horses={horses!} busy={busy || botTurn || away} selected={remote ? selected : undefined}
      onMove={(h, to) => { place(color, h, to); client.moves.moveHorse!(h); }} />
  );

  let table;
  if (remote) {
    table = (
      <div className="split">
        {board}
        <aside className="panel">
          <div>
            <h2 style={{ color: COLORS[over ? state.winner! : color] }}>{over ? tr('{0} thắng!', colorName(state.players, state.winner!)) : tr('Lượt {0}', colorName(state.players, color))}</h2>
            {!over && (
              <p className="big-text" aria-live="polite">
                {state.dice && !rolling && <>{tr('Đổ được {0}.', state.dice.join(' + '))}<br /></>}{status}
              </p>
            )}
          </div>
          {!over && cup(color, true)}
          <div className="remote">
            <div>
              <button aria-label={tr('Ngựa trước')} disabled={!canPick} onClick={() => cycle(-1)}>◀</button>
              <button aria-label={tr('Ngựa sau')} disabled={!canPick} onClick={() => cycle(1)}>▶</button>
            </div>
            {over ? winButton : (
              <button className="ok" disabled={botTurn || !(canRoll || canPick)} onClick={ok}>
                {state.dice === null ? tr('OK: đổ xúc xắc') : tr('OK: đi ngựa này')}
              </button>
            )}
          </div>
        </aside>
      </div>
    );
  } else if (solo) {
    const undo = bgio.G.undo;
    // Bật tự đi thì đi lại một nước bắt buộc chỉ làm máy đi y như cũ.
    const canUndo = !!undo && !over && !busy
      && !(autoMove && legalMoves({ ...state, horses: undo.horses, dice: undo.dice, turn: undo.turn }).length === 1);
    table = (
      <div className="split">
        {board}
        <aside className="panel">
          <ul className="bot-list">
            {state.players.slice(1).map((c, i) => (
              <li key={c} className={state.turn === i + 1 && !over ? 'active' : undefined}>
                <span style={{ background: COLORS[c] }} />
                <strong>{colorName(state.players, c)}{tr(' (máy)')}</strong>
                <small>{state.turn === i + 1 && !over ? (rolling ? tr('Đang đổ…') : tr('Đang đi…')) : tr('Chờ lượt')}</small>
              </li>
            ))}
          </ul>
          <div className="mine" style={{ '--seat': COLORS[state.players[0]!] } as React.CSSProperties}>
            <h2>{over ? (winnerSeat === 0 ? tr('Bạn thắng!') : tr('Máy thắng')) : botTurn ? tr('Máy đang đi') : tr('Lượt của bạn')}</h2>
            {!over && cup(state.players[0]!, !botTurn)}
            {!over && !botTurn && <p className="hint" aria-live="polite">{status}</p>}
            {winButton}
            {/* Trong phòng bàn không lưu nước đi để đi lại. */}
            {!net && <button className="outline-btn" disabled={!canUndo} onClick={() => { client.moves.undo!(); reset(); }}>{tr('Đi lại nước vừa rồi')}</button>}
          </div>
        </aside>
      </div>
    );
  } else {
    // Chỗ ngồi của mỗi màu trùng góc chuồng trên bàn.
    const corners: Spot[] = ['tl', 'tr', 'br', 'bl'];
    const sideways = layout === 'sides' && landscape;
    const endAt = net || winnerSeat < 0 || isBot(winnerSeat) ? 0 : winnerSeat;
    const seats = state.players.map((c, seat) => {
      const mine = c === color && !over;
      const at = corners[c]!;
      return {
        at,
        color: COLORS[c],
        active: mine,
        angle: sideways ? (at.endsWith('l') ? 90 : -90) : undefined,
        content: (
          <>
            <p className="name">{colorName(state.players, c)}{isBot(seat) && tr(' (máy)')}</p>
            {mine && cup(c, true)}
            {!over && <p className="hint" aria-live={mine ? 'polite' : undefined}>{mine ? status : tr('Chờ lượt')}</p>}
            {over && seat === endAt && winButton}
          </>
        ),
      };
    });
    table = <Table me={net?.seat} seats={seats} className="board-table">{board}</Table>;
  }

  const body = (
    <>
      {table}
      <KickSplash {...splash} players={state.players} />
      {over && !moving && !hidden && !invite && <GameReport state={state} onRematch={rematch} onClose={() => setHidden(true)} />}
      {over && hidden && <button className="gold-btn result-open" onClick={() => setHidden(false)}>{tr('Xem biên bản')}</button>}
    </>
  );
  if (net) return body;
  return (
    <LuotContext.Provider value={{ slug: 'ca-ngua', table: '', title: tr('Cờ cá ngựa') }}>
    <Frame title={tr('Cờ cá ngựa')} how={rulesText(state.options)} over={over} onNew={() => start(null)}
      controls={{ slug: 'ca-ngua', mode: modeOf('ca-ngua', { humans: match!.numPlayers - botsOf(match!), layout }) }}
      items={(close) => namesItem(t('names.item'), () => { close(); setNaming(true); })}>
      {botsOf(match!) > 0 && !over && <TurnBanner text={tr('Lượt {0}{1}', colorName(state.players, state.players[state.turn]!), isBot(state.turn) ? tr(' (máy)') : '')} />}
      {body}
      {inviteSheet}
      {naming && <NamesDialog names={seatNames.names} numPlayers={match!.numPlayers} bots={botsOf(match!)} rename={seatNames.rename} close={() => setNaming(false)} />}
    </Frame>
    </LuotContext.Provider>
  );
}
