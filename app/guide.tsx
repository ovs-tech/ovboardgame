'use client';
// Tờ hướng dẫn kiểu sách lật: nội dung tự chia trang theo màn hình, vuốt hoặc bấm mũi tên để lật.
import { tr } from '../lib/i18n';
import { useContext, type ReactNode } from 'react';
import { Book, type Block } from './book';
import { CardDocs, CardTile } from './card-info';
import { Cover } from './covers';
import { GAMES } from './games';

export function Guide({ title, how, house, action, onClose }: {
  title: string;
  how: string[];
  house?: ReactNode;
  action?: { label: string; run: () => void };
  onClose: () => void;
}) {
  const docs = useContext(CardDocs);
  const info = GAMES.find((g) => g.name === title);

  const chapters = [tr('Cách chơi')];
  const blocks: Block[] = [{
    chapter: 0,
    node: (
      <header className="guide-hero">
        {info && <Cover slug={info.slug} className="guide-cover" />}
        <small>{tr('Tờ hướng dẫn')}</small>
        <h2>{title}</h2>
        {info && (
          <>
            <p>{info.about}</p>
            <div>
              <span>{tr('👥 {0} người', info.min === info.max ? info.min : `${info.min}–${info.max}`)}</span>
              <span>⏱️ {info.time}</span>
              {docs && <span>{tr('🃏 {0} loại lá', docs.length)}</span>}
            </div>
          </>
        )}
      </header>
    ),
  }];
  how.forEach((r, n) => {
    // Câu mở đầu bằng "Đêm: …" thì tách chữ đầu làm tiêu đề cho dễ lướt.
    const [, lead, rest] = /^([^.:]{2,32}):\s(.+)$/.exec(r) ?? [];
    blocks.push({ chapter: 0, node: <div className="guide-step" data-n={n + 1}><div>{lead && <b>{lead}</b>}{rest ?? r}</div></div> });
  });
  if (docs) {
    const chapter = chapters.push(tr('Từng lá bài')) - 1;
    for (const group of new Set(docs.map((d) => d.group))) {
      if (group) blocks.push({ chapter, title: true, node: <h3 className="card-group">{group}</h3> });
      for (const d of docs.filter((x) => x.group === group)) blocks.push({ chapter, tile: true, node: <CardTile doc={d} /> });
    }
  }
  if (house) blocks.push({ chapter: chapters.push(tr('Luật nhà mình')) - 1, alone: true, node: house });

  return (
    <Book label={tr('{0} — tờ hướng dẫn', title)} color={info?.color ?? 'var(--accent)'} chapters={chapters} blocks={blocks}
      version={[how.join('|'), docs?.length ?? 0, !!house].join()} action={action} onClose={onClose} />
  );
}
