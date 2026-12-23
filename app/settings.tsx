'use client';
// Màn cài đặt chung kiểu menu game: thanh bên chọn nhóm, bên phải là các mục của nhóm.
// Thêm mục mới: thêm một <Row> vào nhóm có sẵn. Thêm nhóm: thêm một phần tử vào `GROUPS`.
import { useState, type ReactNode } from 'react';
import { isMuted, setMuted } from '../lib/feedback';
import { introOn, setIntroAll } from './controls';
import { NAME_KEY, saveName } from '../lib/names';
import { NameField } from './room-menu';
import { LANGS } from '../lib/i18n';
import { chooseLang, useLang, useT } from '../lib/i18n/react';
import { MOTION_KEY, pickSkin, saveSkin, SKIN_KEY, SKINS } from '../lib/skin/skin';
import { applyLook, fxOn, motionOn, setFx } from './skin';
import { applyUpdate, checkUpdate, type Result } from '../lib/update/update';

/** Một mục cài đặt: tên và giải thích bên trái, nút chỉnh bên phải. */
function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="set-row">
      <span><strong>{label}</strong>{hint && <small>{hint}</small>}</span>
      {children}
    </div>
  );
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  const t = useT();
  return (
    <button className="set-switch" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      <i aria-hidden /><span aria-hidden>{t(on ? 'set.on' : 'set.off')}</span>
    </button>
  );
}

function Look() {
  const t = useT();
  const [skin, setSkin] = useState(() => pickSkin(localStorage.getItem(SKIN_KEY)));
  const [motion, setMotion] = useState(motionOn);
  const [fx, setFxState] = useState(fxOn);
  return (
    <>
      <h4>{t('set.theme')}</h4>
      <div className="set-skins" role="group" aria-label={t('set.theme')}>
        {SKINS.toReversed().map((s) => (
          <button key={s.id} className="skin-pick" aria-pressed={skin === s.id}
            onClick={() => { localStorage.setItem(SKIN_KEY, saveSkin(s.id)); setSkin(s.id); applyLook(s.id, motion); }}>
            <i className={`skin-thumb thumb-${s.id}`} aria-hidden />
            <span><strong>{t(`skin.${s.id}.name`)}</strong><small>{t(`skin.${s.id}.about`)}</small></span>
          </button>
        ))}
      </div>
      <h4>{t('set.effects')}</h4>
      <Row label={t('set.fx')} hint={t('set.fx.hint')}>
        <Switch label={t('set.fx')} on={fx} onChange={(on) => { setFx(on); setFxState(on); }} />
      </Row>
      <Row label={t('set.motion')} hint={t('set.motion.hint')}>
        <Switch label={t('set.motion')} on={motion}
          onChange={(on) => { localStorage.setItem(MOTION_KEY, on ? '1' : '0'); setMotion(on); applyLook(skin, on); }} />
      </Row>
    </>
  );
}

function Sound() {
  const t = useT();
  const [muted, setMutedState] = useState(isMuted);
  return (
    <Row label={t('set.sound')} hint={t('set.sound.hint')}>
      <Switch label={t('set.sound')} on={!muted} onChange={(on) => { setMuted(!on); setMutedState(!on); }} />
    </Row>
  );
}

function Play() {
  const t = useT();
  const [intro, setIntro] = useState(() => introOn());
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  return (
    <>
    <Row label={t('set.name')} hint={t('set.name.hint')}>
      <NameField value={name} label={t('welcome.label')} onSave={(n) => { saveName(n); setName(localStorage.getItem(NAME_KEY) ?? ''); }} />
    </Row>
    <Row label={t('set.intro')} hint={t('set.intro.hint')}>
      <Switch label={t('set.intro')} on={intro} onChange={(on) => { setIntroAll(on); setIntro(on); }} />
    </Row>
    </>
  );
}

function Language() {
  const lang = useLang();
  const t = useT();
  return (
    <div className="set-langs" role="group" aria-label={t('set.cat.lang')}>
      {LANGS.map((l) => (
        <button key={l.id} className="chip" lang={l.id} aria-pressed={lang === l.id} onClick={() => chooseLang(l.id)}>{l.name}</button>
      ))}
    </div>
  );
}

function Update() {
  const t = useT();
  const [state, setState] = useState<Result | 'checking' | 'loading' | 'failed' | null>(null);
  const check = () => { setState('checking'); checkUpdate().then(setState); };
  const update = () => { setState('loading'); applyUpdate().then((ok) => { if (!ok) setState('failed'); }); };
  const msg = { latest: 'set.update.latest', newer: 'set.update.newer', offline: 'set.update.offline', dev: 'set.update.dev', checking: 'set.update.checking', loading: 'set.update.loading', failed: 'set.update.failed' } as const;
  return (
    <>
      <Row label={t('set.update.version')} hint={state ? t(msg[state]) : undefined}>
        <strong>{process.env.NEXT_PUBLIC_VERSION ?? ''}</strong>
      </Row>
      <button className="set-btn" disabled={state === 'checking' || state === 'loading'} onClick={check}>{t('set.update.check')}</button>
      {(state === 'newer' || state === 'loading' || state === 'failed') && (
        <>
          <button className="set-btn primary" disabled={state === 'loading'} onClick={update}>{t('set.update.force')}</button>
          <small className="set-note">{t('set.update.hint')}</small>
        </>
      )}
    </>
  );
}

// Hình nét đơn cho thanh bên, khung 24×24.
const GROUPS = [
  { id: 'look', label: 'set.cat.look', icon: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h.01', Panel: Look },
  { id: 'sound', label: 'set.cat.sound', icon: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12', Panel: Sound },
  { id: 'play', label: 'set.cat.play', icon: 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01', Panel: Play },
  { id: 'lang', label: 'set.cat.lang', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18', Panel: Language },
  { id: 'update', label: 'set.cat.update', icon: 'M12 4v10M7 9l5 5 5-5M5 19h14', Panel: Update },
] as const;

export function Settings({ close }: { close: () => void }) {
  const t = useT();
  const [current, setCurrent] = useState<(typeof GROUPS)[number]['id']>(GROUPS[0].id);
  const { id, label, Panel } = GROUPS.find((g) => g.id === current)!;

  return (
    <div className="set-back" role="dialog" aria-modal="true" aria-label={t('set.title')}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <div className="set-panel">
        <header>
          <h2>{t('set.title')}</h2>
          <button className="set-done" onClick={close}>{t('set.done')}</button>
        </header>
        <nav aria-label={t('set.title')}>
          {GROUPS.map((g) => (
            <button key={g.id} aria-current={g.id === id ? 'page' : undefined} autoFocus={g.id === GROUPS[0].id} onClick={() => setCurrent(g.id)}>
              <svg viewBox="0 0 24 24" aria-hidden><path d={g.icon} /></svg>
              {t(g.label)}
            </button>
          ))}
        </nav>
        <section key={id} aria-label={t(label)}>
          <h3>{t(label)}</h3>
          <Panel />
        </section>
      </div>
    </div>
  );
}
