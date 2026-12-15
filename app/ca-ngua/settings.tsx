'use client';
import { tr } from '../../lib/i18n';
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
    { key: 'quick', label: tr('Bộ luật'), values: [[tr('Chuẩn: 4 ngựa lên bậc 3-6'), false], [tr('Chơi nhanh: 2 ngựa lên bậc 5-6'), true]] },
    { key: 'onlySix', label: tr('Ra quân khi đổ'), values: [[two ? tr('Đôi hoặc 1+6') : tr('1 hoặc 6'), false], [two ? tr('Chỉ đôi') : tr('Chỉ 6'), true]] },
    { key: 'jump', label: tr('Gặp ngựa chắn đường'), values: [[tr('Bị chặn'), false], [tr('Được nhảy qua'), true]] },
    { key: 'kickStart', label: tr('Đá ở ô xuất quân'), values: [[tr('Được'), true], [tr('Không'), false]] },
    { key: 'dice', label: tr('Xí ngầu'), values: [[tr('1 viên'), 1], [tr('2 viên, đi theo tổng'), 2]] },
    { key: 'autoMove', label: tr('Đi ngựa'), values: [[tr('Tự kéo ngựa'), false], [tr('Tự đi khi chỉ có 1 nước'), true]] },
  ];
  return (
    <div className="house">
      {choices.map(({ key, label, values }) => (
        <Chips key={key} label={label} value={settings[key]!} options={values as [string, string | number | boolean][]}
          onChange={(v) => onChange({ ...settings, [key]: v })} />
      ))}
      <p className="mode">{tr('Luật được khoá khi ván bắt đầu.')}</p>
      <ShareRules options={settings} />
    </div>
  );
}

export function rulesText(options: Options): string[] {
  const two = options.dice === 2;
  const bonus = two ? (options.onlySix ? tr('đôi') : tr('đôi hoặc 1+6')) : options.onlySix ? '6' : tr('1 hoặc 6');
  return [
    tr('Ra quân. Đổ {0} thì đưa một ngựa ra ô xuất quân, và được đổ thêm lượt.', bonus),
    tr('Đua. {0}{1} Đến đúng ô của đối phương thì đá về chuồng.', two ? tr('Một ngựa đi tổng hai viên xí ngầu. ') : tr('Đi đúng số ô trên xúc xắc. '), options.jump ? tr('Được nhảy qua ngựa khác.') : tr('Không nhảy qua ngựa khác.')),
    ...(options.kickStart ? [] : [tr('Đối phương đứng ở ô xuất quân thì chưa ra quân được.')]),
    tr('Về chuồng. {0} Lên thang: đổ đúng số bậc muốn lên, không vượt ngựa phía trên.', two ? tr('Đổ dư thì ngựa dừng ở cửa chuồng.') : tr('Phải đi vừa đúng tới cửa chuồng.')),
    tr('Thắng. {0}', options.quick ? tr('2 ngựa đứng ở bậc 5, 6.') : tr('4 ngựa đứng ở bậc 3, 4, 5, 6.')),
  ];
}
