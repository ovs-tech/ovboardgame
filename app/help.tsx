'use client';
// Sổ sửa lỗi: bố cục như tờ hướng dẫn, mỗi lỗi một chương, từng bước có hình.
import { useEffect, useState, type ReactNode } from 'react';
import { useT } from '../lib/i18n/react';
import { askLocalNet, deviceOf, queryLocalNet, shortcutOf, stepsOf, type PermState, type Step } from '../lib/net-perm/net-perm';
import { Book, type Block } from './book';
import './help.css';

export type Topic = 'net' | 'wifi' | 'host' | 'camera';
const TOPICS: Topic[] = ['net', 'wifi', 'host', 'camera'];

type ArtKind = Step['art'] | 'phone' | 'sun' | 'qr' | 'camera';

function Art({ art, label = '' }: { art: ArtKind; label?: string }) {
  const toggle = <><rect className="h-on" x="88" y="22" width="22" height="14" rx="7" /><circle className="h-knob" cx="103" cy="29" r="5" /></>;
  const drawn: Record<ArtKind, ReactNode> = {
    bar: (
      <>
        <rect className="h-box" x="4" y="18" width="112" height="24" rx="12" />
        {label ? <text x="100" y="35" className="h-big">{label}</text>
          : <><circle className="h-hot" cx="18" cy="30" r="11" /><path className="h-line" d="M12 27h12M12 33h12M16 25v4M21 31v4" /></>}
        <path className="h-line h-faint" d="M36 30h46" />
      </>
    ),
    list: <><rect className="h-box" x="4" y="12" width="112" height="36" rx="8" /><text x="12" y="34" className="h-left">{label}</text><path className="h-line" d="M101 23l7 7-7 7" /></>,
    switch: <><rect className="h-box" x="4" y="12" width="112" height="36" rx="8" /><text x="12" y="34" className="h-left">{label}</text>{toggle}</>,
    wifi: <><path className="h-line h-blink" d="M40 22q20-18 40 0M48 31q12-11 24 0" /><circle className="h-dot" cx="60" cy="40" r="4" /><text x="60" y="56">{label}</text></>,
    phone: <><rect className="h-box" x="44" y="3" width="32" height="54" rx="6" /><path className="h-line" d="M55 8h10M52 30l6 6 11-13" /></>,
    sun: <><circle className="h-hot" cx="60" cy="30" r="12" /><path className="h-line h-blink" d="M60 6v7M60 47v7M36 30h7M77 30h7M43 13l5 5M72 42l5 5M77 13l-5 5M48 42l-5 5" /></>,
    qr: <><path className="h-line" d="M34 14V6h10M76 6h10v8M86 46v8H76M44 54H34v-8" /><path className="h-dot" d="M46 16h11v11H46zM63 16h11v11H63zM46 33h11v11H46zM64 34h5v5h-5zM70 40h4v4h-4z" /></>,
    camera: <><rect className="h-box" x="28" y="15" width="64" height="40" rx="8" /><path className="h-line" d="M48 15l5-8h14l5 8" /><circle className="h-hot" cx="60" cy="35" r="11" /></>,
  };
  return <svg className="help-art" viewBox="0 0 120 60" aria-hidden>{drawn[art]}</svg>;
}

/** `topic`: mở thẳng chương của lỗi đang gặp; bỏ trống thì mở mục lục. */
export function Help({ topic, onClose }: { topic?: Topic; onClose: () => void }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [perm, setPerm] = useState<PermState>('unknown');
  const [asked, setAsked] = useState(false); // đã bấm xin mà hộp hỏi chưa hiện
  useEffect(() => { void queryLocalNet().then(setPerm); }, []);
  const device = deviceOf(navigator.userAgent, navigator.maxTouchPoints);
  const shortcut = shortcutOf(device, location.origin);

  const step = (chapter: number, n: number, art: ArtKind, text: string, label?: string): Block => ({
    chapter, node: <div className="guide-step help-step" data-n={n}><Art art={art} label={label} /><p>{text}</p></div>,
  });
  const steps: Record<Topic, [ArtKind, string, string?][]> = {
    net: stepsOf(device).map((s) => [s.art, t(`net.step.${s.text}`), s.label]),
    wifi: [['wifi', t('net.step.sameWifi'), 'Wi-Fi'], ['wifi', t('net.step.hotspot'), 'Hotspot']],
    host: [['phone', t('help.step.hostOpen')], ['sun', t('help.step.hostAwake')], ['qr', t('help.step.hostScan')]],
    camera: [['bar', t('net.step.siteIcon')], ['switch', t('help.step.camAllow'), 'Camera'], ['camera', t('help.step.camApp')]],
  };

  const blocks: Block[] = [{
    chapter: 0,
    node: (open) => (
      <>
        <header className="guide-hero">
          <small>{t('help.title')}</small>
          <h2>{t('help.intro')}</h2>
        </header>
        <div className="help-index">
          {TOPICS.map((id, i) => <button key={id} onClick={() => open(i + 1)}>{t(`help.q.${id}`)}<span aria-hidden>›</span></button>)}
        </div>
      </>
    ),
  }];
  TOPICS.forEach((id, i) => {
    blocks.push({ chapter: i + 1, title: true, node: <h3 className="help-q">{t(`help.q.${id}`)}</h3> });
    // Trình duyệt còn chưa hỏi thì xin ngay tại đây, khỏi phải vào cài đặt.
    if (id === 'net' && perm === 'prompt') {
      blocks.push({
        chapter: i + 1,
        node: (
          <div className="help-shortcut">
            <span>{t(asked ? 'net.askNone' : 'net.askHint')}</span>
            <button onClick={() => { setAsked(false); void askLocalNet().then((state) => { setPerm(state); setAsked(state === 'prompt'); }); }}>{t('net.ask')}</button>
          </div>
        ),
      });
    }
    steps[id].forEach(([art, text, label], n) => blocks.push(step(i + 1, n + 1, art, text, label)));
    if (id === 'net' && shortcut) {
      blocks.push({
        chapter: i + 1,
        node: (
          <div className="help-shortcut">
            <span>{t('net.shortcut')}</span>
            <code>{shortcut}</code>
            <button onClick={() => { void navigator.clipboard?.writeText(shortcut).then(() => setCopied(true)); }}>{t(copied ? 'net.copied' : 'net.copy')}</button>
          </div>
        ),
      });
    }
  });

  return (
    <Book label={t('help.title')} color="var(--accent)" className="help-back" version={t('help.title')}
      chapters={[t('help.tab.index'), ...TOPICS.map((id) => t(`help.tab.${id}`))]} blocks={blocks}
      start={topic ? TOPICS.indexOf(topic) + 1 : 0} onClose={onClose} />
  );
}
