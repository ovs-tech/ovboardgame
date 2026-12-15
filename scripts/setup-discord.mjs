// Dựng khu OV BOARD GAME trong server Discord, theo mẫu các khu game khác của OVStudio
// (releases, devlog, chat, challenges, showcase, feedback). Chạy lại nhiều lần vẫn an toàn.
//
//   DISCORD_BOT_TOKEN=... node scripts/setup-discord.mjs [--gh]
//
// Bot cần quyền: Manage Channels, Manage Webhooks, Create Invite. Token chỉ lấy từ biến môi trường.
// --gh: ghi luôn hai webhook vào secret của repo qua `gh secret set` (cần gh đã đăng nhập).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const token = process.env.DISCORD_BOT_TOKEN;
const guild = process.env.DISCORD_GUILD_ID ?? '1416599662714028153';
if (!token) { console.error('Thiếu DISCORD_BOT_TOKEN'); process.exit(1); }

const TEXT = 0, CATEGORY = 4, NEWS = 5, FORUM = 15;
const api = async (method, path, body) => {
  for (;;) {
    const res = await fetch(`https://discord.com/api/v10${path}`, {
      method,
      headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    if (res.status === 429) {
      const { retry_after } = await res.json();
      await new Promise((r) => setTimeout(r, retry_after * 1000 + 100));
      continue;
    }
    if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${await res.text()}`);
    return res.status === 204 ? null : res.json();
  }
};

const CATEGORY_NAME = 'OV BOARD GAME';
// [tên, loại, mô tả, phương án dự phòng nếu server không hỗ trợ loại này]
const CHANNELS = [
  ['board-releases', NEWS, 'Thông báo bản mới (tự động từ GitHub Release).'],
  ['board-devlog', TEXT, 'Nhật ký làm game.'],
  ['board-chat', TEXT, 'Rủ nhau chơi, trò chuyện về OV Board Game.'],
  ['board-challenges', FORUM, 'Thử thách và luật nhà.'],
  ['board-showcase', TEXT, 'Khoe ván hay, khoảnh khắc vui.'],
  ['board-feedback', FORUM, 'Báo lỗi, góp ý, đề xuất game mới.'],
];

const channels = await api('GET', `/guilds/${guild}/channels`);
let cat = channels.find((c) => c.type === CATEGORY && c.name.toLowerCase() === CATEGORY_NAME.toLowerCase());
cat ??= await api('POST', `/guilds/${guild}/channels`, { name: CATEGORY_NAME, type: CATEGORY });
console.log(`Category: ${cat.name}`);

const made = {};
for (const [name, type, topic] of CHANNELS) {
  let ch = channels.find((c) => c.name === name && c.parent_id === cat.id);
  if (!ch) {
    // Loại tin tức / diễn đàn cần bật Community; không có thì dùng kênh chữ.
    for (const t of type === TEXT ? [TEXT] : [type, TEXT]) {
      try { ch = await api('POST', `/guilds/${guild}/channels`, { name, type: t, topic, parent_id: cat.id }); break; }
      catch (e) { if (t === TEXT) throw e; console.warn(`  ${name}: loại ${t} không dùng được, đổi sang kênh chữ`); }
    }
  }
  made[name] = ch;
  console.log(`Kênh: #${ch.name}`);
}

const hook = async (ch) => {
  const hooks = await api('GET', `/channels/${ch.id}/webhooks`);
  const found = hooks.find((h) => h.name === 'OV Board Game' && h.token);
  const h = found ?? await api('POST', `/channels/${ch.id}/webhooks`, { name: 'OV Board Game' });
  return `https://discord.com/api/webhooks/${h.id}/${h.token}`;
};
const secrets = {
  DISCORD_WEBHOOK_URL: await hook(made['board-releases']),
  DISCORD_DEVLOG_WEBHOOK_URL: await hook(made['board-devlog']),
};

// Link mời không hết hạn, vào thẳng kênh chat; thay vào LINKS.discord.
const invite = await api('POST', `/channels/${made['board-chat'].id}/invites`, { max_age: 0, max_uses: 0 });
const url = `https://discord.gg/${invite.code}`;
const file = new URL('../app/community.tsx', import.meta.url);
writeFileSync(file, readFileSync(file, 'utf8').replace(/discord: '[^']*'/, `discord: '${url}'`));
console.log(`Invite: ${url} (đã ghi vào app/community.tsx)`);

if (process.argv.includes('--gh')) {
  for (const [k, v] of Object.entries(secrets)) {
    execFileSync('gh', ['secret', 'set', k], { input: v, stdio: ['pipe', 'inherit', 'inherit'] });
    console.log(`Đã đặt secret ${k}`);
  }
} else {
  console.log('Chưa đặt secret GitHub: chạy lại với --gh (webhook là URL bí mật nên không in ra).');
}
