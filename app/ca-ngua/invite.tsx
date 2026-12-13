'use client';
// Chia sẻ luật nhà bằng link và mã QR, và màn người nhận nhìn thấy.
import { useState } from 'react';
import type { Options } from '../../lib/ca-ngua/rules';
import { encodeHouse } from '../../lib/share/house';
import { appUrl, Paper, Qr, SendButton } from '../report';

function RuleList({ options }: { options: Options }) {
  const two = options.dice === 2;
  const rows = [
    ['Ra quân', two ? (options.onlySix ? 'Chỉ đôi' : 'Đôi hoặc 1+6') : options.onlySix ? 'Chỉ 6' : '1 hoặc 6'],
    ['Ngựa chắn đường', options.jump ? 'Được nhảy qua' : 'Bị chặn'],
    ['Đá ở ô xuất quân', options.kickStart ? 'Được' : 'Không'],
    ['Xí ngầu', two ? '2 viên' : '1 viên'],
    ['Số ngựa', options.quick ? '2 ngựa' : '4 ngựa'],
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
      <button className="send-btn" onClick={() => setOpen(true)}>Chia sẻ luật nhà</button>
      {open && (
        <Paper label="Chia sẻ luật nhà" back="Gấp lại" onBack={() => setOpen(false)}>
          <h2>Luật nhà mình</h2>
          <RuleList options={options} />
          <Qr url={url} caption="Quét để chơi đúng luật này" />
          <SendButton label="Gửi link luật" text="Chơi cờ cá ngựa theo luật nhà mình nhé" url={url} />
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
    <Paper label="Lời mời chơi theo luật nhà" back="Bỏ qua" onBack={onClose}>
      <h2>Bạn được mời chơi theo luật này</h2>
      <RuleList options={options} />
      <button className="primary-btn" onClick={onAccept}>Mở hộp với luật này</button>
      <button className="link" onClick={onStandard}>Dùng luật chuẩn</button>
    </Paper>
  );
}
