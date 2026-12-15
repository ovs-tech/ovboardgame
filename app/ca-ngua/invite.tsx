'use client';
// Chia sẻ luật nhà bằng link và mã QR, và màn người nhận nhìn thấy.
import { tr } from '../../lib/i18n';
import { useState } from 'react';
import type { Options } from '../../lib/ca-ngua/rules';
import { encodeHouse } from '../../lib/share/house';
import { appUrl, Paper, Qr, SendButton } from '../report';

function RuleList({ options }: { options: Options }) {
  const two = options.dice === 2;
  const rows = [
    [tr('Ra quân'), two ? (options.onlySix ? tr('Chỉ đôi') : tr('Đôi hoặc 1+6')) : options.onlySix ? tr('Chỉ 6') : tr('1 hoặc 6')],
    [tr('Ngựa chắn đường'), options.jump ? tr('Được nhảy qua') : tr('Bị chặn')],
    [tr('Đá ở ô xuất quân'), options.kickStart ? tr('Được') : tr('Không')],
    [tr('Xí ngầu'), two ? tr('2 viên') : tr('1 viên')],
    [tr('Số ngựa'), options.quick ? tr('2 ngựa') : tr('4 ngựa')],
  ];
  return (
    <dl className="rule-list">
      {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}

export function ShareRules({ options }: { options: Options }) {
  const [open, setOpen] = useState(false);
  const url = open ? appUrl(`/ca-ngua/?luat=${encodeHouse(options)}`) : '';
  return (
    <>
      <button className="send-btn" onClick={() => setOpen(true)}>{tr('Chia sẻ luật nhà')}</button>
      {open && (
        <Paper label={tr('Chia sẻ luật nhà')} back={tr('Gấp lại')} onBack={() => setOpen(false)}>
          <h2>{tr('Luật nhà mình')}</h2>
          <RuleList options={options} />
          <Qr url={url} caption={tr('Quét để chơi đúng luật này')} />
          <SendButton label={tr('Gửi link luật')} text={tr('Chơi cờ cá ngựa theo luật nhà mình nhé')} url={url} />
        </Paper>
      )}
    </>
  );
}

export function Invite({ options, onAccept, onStandard, onClose }: {
  options: Options;
  onAccept: () => void;
  onStandard: () => void;
  onClose: () => void;
}) {
  return (
    <Paper label={tr('Lời mời chơi theo luật nhà')} back={tr('Bỏ qua')} onBack={onClose}>
      <h2>{tr('Bạn được mời chơi theo luật này')}</h2>
      <RuleList options={options} />
      <button className="primary-btn" onClick={onAccept}>{tr('Mở hộp với luật này')}</button>
      <button className="link" onClick={onStandard}>{tr('Dùng luật chuẩn')}</button>
    </Paper>
  );
}
