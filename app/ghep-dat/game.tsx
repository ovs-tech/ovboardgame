'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/ghep-dat/bot';
import { GhepDat } from '../../lib/ghep-dat/game';
import { claims, spots, type Kind, type State } from '../../lib/ghep-dat/rules';
import { useBrain } from '../bot';
import { GameLog } from '../log';
import { Shell, type Moves } from '../shell';
import { spots as seatSpots, Table } from '../table';
import { anchor, TileArt } from './tile';

const RULES = [
  tr('Tới lượt, đặt mảnh đang lật vào ô sáng sao cho thành khớp thành, đường khớp đường, ruộng khớp ruộng. Bấm Xoay để đổi hướng.'),
  tr('Sau đó có thể cắm một người lên thành, đường, tu viện hoặc ruộng của mảnh đó, nếu vùng ấy chưa có ai.'),
  tr('Thành xong: 2 điểm mỗi mảnh và mỗi cờ. Đường xong: 1 điểm mỗi mảnh. Tu viện đủ 8 mảnh quanh: 9 điểm. Người được trả về.'),
  tr('Người cắm ruộng ở lại tới cuối ván: 3 điểm cho mỗi thành đã xong nằm kề.'),
  tr('Hết mảnh: vùng dở dang tính 1 điểm mỗi mảnh. Nhiều người cùng vùng thì ai đông hơn lấy điểm, bằng nhau cùng lấy.'),
];
const PAINT = ['#d64545', '#3d7ec9', '#e8e4da', '#f0b429', '#8b5fbf'];
const KIND: Record<Kind, string> = { c: tr('Thành'), r: tr('Đường'), f: tr('Ruộng'), m: tr('Tu viện') };

/** Người cắm: toạ độ vùng rồi xoay theo mảnh. */
const meeple = (x: number, y: number, tile: number, rot: number, kind: Kind, i: number, color: string, key?: number | string, ghost?: boolean, onClick?: () => void) => {
  const [ax, ay] = anchor(tile, kind, i);
  const turned = [[ax, ay], [100 - ay, ax], [100 - ax, 100 - ay], [ay, 100 - ax]][rot]!;
  return (
    <circle key={key} cx={x * 100 + turned[0]!} cy={y * 100 + turned[1]!} r={ghost ? 11 : 10} fill={color} stroke="#fff" strokeWidth={3}
      opacity={ghost ? 0.6 : 1} strokeDasharray={kind === 'f' ? '5 3' : undefined} onClick={onClick} />
  );
};
const art = (x: number, y: number, tile: number, rot: number) => (
  <g transform={`translate(${x * 100} ${y * 100}) rotate(${rot * 90} 50 50)`}><TileArt tile={tile} /></g>
);

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { board, tile, turn, over, winners, scores, supply, meeples, bag, log } = state;
  const [rot, setRot] = useState(0);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [claim, setClaim] = useState<{ kind: Kind; i: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => { setSpot(null); setClaim(null); setRot(0); if (board.length > 1) feedback(over ? 'win' : 'step'); }, [board.length, over]);
  useBrain(brain, state, moves, isBot);

  const human = !over && !isBot(turn) && (me === null || me === turn) && tile !== null;
  const legal = human ? spots(board, tile) : [];
  const places = seatSpots(scores.length);
  const options = spot && tile !== null ? claims(state, spot.x, spot.y, rot) : [];

  const xs = [...board.map((p) => p.x), ...legal.map((p) => p.x)];
  const ys = [...board.map((p) => p.y), ...legal.map((p) => p.y)];
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];

  /** Chạm ô sáng: chọn chỗ và xoay sang hướng hợp lệ đầu tiên. */
  const choose = (x: number, y: number) => {
    const ok = legal.filter((l) => l.x === x && l.y === y).map((l) => l.rot);
    setRot(ok.includes(rot) ? rot : ok[0]!);
    setSpot({ x, y });
    setClaim(null);
  };
  const turnTile = () => {
    setClaim(null);
    if (!spot) return setRot((rot + 1) % 4);
    const ok = legal.filter((l) => l.x === spot.x && l.y === spot.y).map((l) => l.rot);
    setRot([1, 2, 3, 4].map((k) => (rot + k) % 4).find((r) => ok.includes(r))!);
  };

  return (
    <Table me={me}
      seats={scores.map((score, p) => ({
        at: places[p]!,
        color: PAINT[p],
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} điểm · {3}♟{4}', who(p), isBot(p) && tr(' (máy)'), score, supply[p], winners.includes(p) && tr(' · Thắng!'))}</p>
            {human && p === turn && (
              <>
                <div className="row">
                  <svg viewBox="0 0 100 100" className="held-tile" onClick={turnTile}>{art(0, 0, tile!, rot)}</svg>
                  <button className="big small" onClick={turnTile}>{tr('Xoay ↻')}</button>
                  {spot && <button className="big small primary" onClick={() => moves.place!(spot.x, spot.y, rot, claim)}>{tr('Đặt')}</button>}
                </div>
                {spot && options.length > 0 && (
                  <div className="row">
                    {options.map((o) => (
                      <button key={`${o.kind}${o.i}`} className="chip-btn" aria-pressed={claim?.kind === o.kind && claim.i === o.i}
                        onClick={() => setClaim(claim?.kind === o.kind && claim.i === o.i ? null : o)}>
                        {KIND[o.kind]}{options.filter((x) => x.kind === o.kind).length > 1 ? ` ${o.i + 1}` : ''}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            {over && p === 0 && !me && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <GameLog lines={[log]} />
      <p className="hint">{tr('Còn {0} mảnh', bag.length + (tile === null ? 0 : 1))}<button className="link" onClick={() => setZoom(zoom === 1 ? 1.8 : 1)}> {zoom === 1 ? '🔍+' : '🔍−'}</button></p>
      <div className="map">
        <svg viewBox={`${minX * 100} ${minY * 100} ${(maxX - minX + 1) * 100} ${(maxY - minY + 1) * 100}`} style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }} role="img" aria-label={tr('Bản đồ')}>
          {board.map((p) => <g key={`${p.x},${p.y}`} className="drop">{art(p.x, p.y, p.tile, p.rot)}</g>)}
          {[...new Set(legal.map((l) => `${l.x},${l.y}`))].map((key) => {
            const [x, y] = key.split(',').map(Number) as [number, number];
            return <rect key={key} x={x * 100 + 4} y={y * 100 + 4} width={92} height={92} rx={8} fill="#f5d90a33" stroke="#f5d90a" strokeWidth={3} onClick={() => choose(x, y)} />;
          })}
          {meeples.map((m, i) => {
            const p = board.find((b) => b.x === m.x && b.y === m.y)!;
            return <g key={`${m.x},${m.y},${m.kind}${m.i}`} className="drop">{meeple(m.x, m.y, p.tile, p.rot, m.kind, m.i, PAINT[m.owner]!, i)}</g>;
          })}
          {spot && tile !== null && (
            <g onClick={turnTile}>
              {art(spot.x, spot.y, tile, rot)}
              {options.map((o) => meeple(spot.x, spot.y, tile, rot, o.kind, o.i,
                claim?.kind === o.kind && claim.i === o.i ? PAINT[turn]! : '#fff', `${o.kind}${o.i}`,
                !(claim?.kind === o.kind && claim.i === o.i)))}
            </g>
          )}
        </svg>
      </div>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={GhepDat} players={[2, 3, 4, 5]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
