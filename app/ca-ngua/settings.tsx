'use client';
import { useEffect, useState } from 'react';
import { DEFAULTS, type Options } from '../../lib/ca-ngua/rules';
import { Chips } from '../box';
import { ShareRules } from './invite';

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

/** Tab "Luật nhà mình" trong tờ hướng dẫn. */
export function HouseRules({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const two = settings.dice === 2;
  const choices: Choice[] = [
    { key: 'quick', label: 'Bộ luật', values: [['Chuẩn: 4 ngựa lên bậc 3-6', false], ['Chơi nhanh: 2 ngựa lên bậc 5-6', true]] },
    { key: 'onlySix', label: 'Ra quân khi đổ', values: [[two ? 'Đôi hoặc 1+6' : '1 hoặc 6', false], [two ? 'Chỉ đôi' : 'Chỉ 6', true]] },
    { key: 'jump', label: 'Gặp ngựa chắn đường', values: [['Bị chặn', false], ['Được nhảy qua', true]] },
    { key: 'kickStart', label: 'Đá ở ô xuất quân', values: [['Được', true], ['Không', false]] },
    { key: 'dice', label: 'Xí ngầu', values: [['1 viên', 1], ['2 viên, đi theo tổng', 2]] },
    { key: 'autoMove', label: 'Đi ngựa', values: [['Tự kéo ngựa', false], ['Tự đi khi chỉ có 1 nước', true]] },
  ];
  return (
    <div className="house">
      {choices.map(({ key, label, values }) => (
        <Chips key={key} label={label} value={settings[key]!} options={values as [string, string | number | boolean][]}
          onChange={(v) => onChange({ ...settings, [key]: v })} />
      ))}
      <p className="mode">Luật được khoá khi ván bắt đầu.</p>
      <ShareRules options={settings} />
    </div>
  );
}

export function rulesText(options: Options): string[] {
  const two = options.dice === 2;
  const bonus = two ? (options.onlySix ? 'đôi' : 'đôi hoặc 1+6') : options.onlySix ? '6' : '1 hoặc 6';
  return [
    `Ra quân. Đổ ${bonus} thì đưa một ngựa ra ô xuất quân, và được đổ thêm lượt.`,
    `Đua. ${two ? 'Một ngựa đi tổng hai viên xí ngầu. ' : 'Đi đúng số ô trên xúc xắc. '}${options.jump ? 'Được nhảy qua ngựa khác.' : 'Không nhảy qua ngựa khác.'} Đến đúng ô của đối phương thì đá về chuồng.`,
    ...(options.kickStart ? [] : ['Đối phương đứng ở ô xuất quân thì chưa ra quân được.']),
    `Về chuồng. ${two ? 'Đổ dư thì ngựa dừng ở cửa chuồng.' : 'Phải đi vừa đúng tới cửa chuồng.'} Lên thang: đổ đúng số bậc muốn lên, không vượt ngựa phía trên.`,
    `Thắng. ${options.quick ? '2 ngựa đứng ở bậc 5, 6.' : '4 ngựa đứng ở bậc 3, 4, 5, 6.'}`,
  ];
}
