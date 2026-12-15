'use client';
// Cài đặt chung của cả tủ game: skin giao diện, hoạt cảnh, âm thanh.
import { useEffect, useState } from 'react';
import { isMuted, setMuted } from '../lib/feedback';
import { LANGS } from '../lib/i18n';
import { chooseLang, useLang, useT } from '../lib/i18n/react';
import { BOTDIM_KEY, MOTION_KEY, pickSkin, saveSkin, SKIN_KEY, SKINS, type SkinId } from '../lib/skin/skin';

function apply(skin: SkinId, motion: boolean) {
  const root = document.documentElement.dataset;
  root.botdim = localStorage.getItem(BOTDIM_KEY) === '0' ? 'off' : 'on';
  root.skin = skin;
  root.motion = motion ? 'on' : 'off';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', SKINS.find((s) => s.id === skin)!.color);
}

const motionOn = () => localStorage.getItem(MOTION_KEY) !== '0';

/** Đặt trong layout: tô lại màu thanh trạng thái theo skin sau khi trang đã dựng. */
export function SkinSync() {
  useEffect(() => apply(pickSkin(localStorage.getItem(SKIN_KEY)), motionOn()), []);
  return null;
}

export function Settings({ close }: { close: () => void }) {
  const [skin, setSkin] = useState(() => pickSkin(localStorage.getItem(SKIN_KEY)));
  const [motion, setMotion] = useState(motionOn);
  const [botDim, setBotDim] = useState(() => localStorage.getItem(BOTDIM_KEY) !== '0');
  const [muted, setMutedState] = useState(isMuted);
  const t = useT();
  const lang = useLang();

  return (
    <div className="pause-back" role="dialog" aria-modal="true" aria-label={t('set.title')}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <div className="pause-card">
        <h2>{t('set.title')}</h2>
        <p>{t('set.lang')}</p>
        <div className="chips" role="group" aria-label={t('set.lang')}>
          {LANGS.map((l) => (
            <button key={l.id} className="chip" lang={l.id} aria-pressed={lang === l.id} onClick={() => chooseLang(l.id)}>{l.name}</button>
          ))}
        </div>
        {lang !== 'vi' && <small>{t('set.langNote')}</small>}
        <p>{t('set.look')}</p>
        {SKINS.toReversed().map((s) => (
          <button key={s.id} className="skin-pick" aria-pressed={skin === s.id}
            onClick={() => { localStorage.setItem(SKIN_KEY, saveSkin(s.id)); setSkin(s.id); apply(s.id, motion); }}>
            <i className={`skin-thumb thumb-${s.id}`} aria-hidden />
            <span><strong>{t(`skin.${s.id}.name`)}</strong><small>{t(`skin.${s.id}.about`)}</small></span>
          </button>
        ))}
        <button className="pause-item" aria-pressed={motion}
          onClick={() => { localStorage.setItem(MOTION_KEY, motion ? '0' : '1'); setMotion(!motion); apply(skin, !motion); }}>
          {t('set.motion', { state: t(motion ? 'set.on' : 'set.off') })}
        </button>
        <button className="pause-item" aria-pressed={botDim}
          onClick={() => { localStorage.setItem(BOTDIM_KEY, botDim ? '0' : '1'); setBotDim(!botDim); apply(skin, motion); }}>
          {t('set.botDim', { state: t(botDim ? 'set.on' : 'set.off') })}
        </button>
        <button className="pause-item" aria-pressed={!muted} onClick={() => { setMuted(!muted); setMutedState(!muted); }}>
          {t(muted ? 'set.soundOff' : 'set.soundOn')}
        </button>
        <button className="pause-item primary-item" autoFocus onClick={close}>{t('set.done')}</button>
      </div>
    </div>
  );
}
