'use client';
import { useEffect, useState } from 'react';
import { DEFAULTS, type Options } from '../../lib/ca-ngua/rules';

const KEY = 'ovbg.ca-ngua.settings';

/** autoMove chỉ là cách thao tác, không phải luật nên không lưu vào ván. */
export type Settings = Options & { autoMove: boolean };

export function useSettings() {
  const [settings, setSettings] = useState<Settings>({ ...DEFAULTS, autoMove: false });
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      setSettings((s) => ({ ...s, ...saved }));
    } catch {}
  }, []);
  const save = (next: Settings) => {
    setSettings(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  return [settings, save] as const;
}

type Choice = { key: keyof Settings; label: string; values: [string, Settings[keyof Settings]][] };

export function SettingsForm({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const two = settings.dice === 2;
  const choices: Choice[] = [
    { key: 'autoMove', label: 'Đi ngựa', values: [['Tự chạm ngựa', false], ['Tự đi khi chỉ có 1 nước', true]] },
    { key: 'dice', label: 'Xí ngầu', values: [['1 viên', 1], ['2 viên (đi theo tổng)', 2]] },
    { key: 'onlySix', label: 'Ra quân, đổ thêm', values: [[two ? 'Đôi hoặc 1+6' : '1 hoặc 6', false], [two ? 'Chỉ đôi' : 'Chỉ 6', true]] },
    { key: 'jump', label: 'Nhảy qua ngựa', values: [['Không', false], ['Được', true]] },
    { key: 'quick', label: 'Thắng khi', values: [['4 ngựa lên bậc 3-6', false], ['Nhanh: 2 ngựa lên bậc 5-6', true]] },
    { key: 'kickStart', label: 'Đá ở ô xuất quân', values: [['Được', true], ['Không', false]] },
  ];
  return (
    <details className="settings">
      <summary>Cài đặt</summary>
      {choices.map(({ key, label, values }) => (
        <label key={key}>
          {label}
          <select value={values.findIndex(([, v]) => v === settings[key])}
            onChange={(e) => onChange({ ...settings, [key]: values[Number(e.target.value)]![1] })}>
            {values.map(([text], i) => <option key={text} value={i}>{text}</option>)}
          </select>
        </label>
      ))}
    </details>
  );
}

export function Rules({ options }: { options: Options }) {
  const two = options.dice === 2;
  const bonus = two ? (options.onlySix ? 'đôi' : 'đôi hoặc 1+6') : options.onlySix ? '6' : '1 hoặc 6';
  return (
    <details>
      <summary>Luật đang dùng</summary>
      <ul>
        <li>Đổ {bonus} để ra quân, và được đổ thêm lượt.</li>
        {two && <li>2 xí ngầu: một ngựa đi tổng hai viên.</li>}
        <li>{options.jump ? 'Được nhảy qua ngựa khác.' : 'Không nhảy qua ngựa khác.'} Đến đúng ô của đối phương thì đá về chuồng.</li>
        {!options.kickStart && <li>Đối phương đứng ở ô xuất quân thì chưa ra quân được.</li>}
        <li>{two ? 'Đổ dư thì ngựa dừng ở cửa chuồng.' : 'Phải đi vừa đúng tới cửa chuồng.'}</li>
        <li>Lên thang: đổ đúng số bậc muốn lên, không vượt ngựa phía trên.</li>
        <li>{options.quick ? 'Thắng khi 2 ngựa đứng ở bậc 5, 6.' : 'Thắng khi 4 ngựa đứng ở bậc 3, 4, 5, 6.'}</li>
      </ul>
    </details>
  );
}
