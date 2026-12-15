# Cộng đồng và thông báo

Liên kết nằm trong `app/community.tsx` (chân kệ, mặt sau hộp, cuối ván).

## Cài một lần (script)

1. Discord Developer Portal: tạo ứng dụng, thêm Bot, copy token. Mời bot vào server với quyền Manage Channels, Manage Webhooks, Create Invite.
2. Chạy (token chỉ nằm trong biến môi trường, không lưu vào repo):

```bash
DISCORD_BOT_TOKEN=... node scripts/setup-discord.mjs --gh
```

Script tạo khu `OV BOARD GAME` (releases, devlog, chat, challenges, showcase, feedback), hai webhook, link mời không hết hạn (tự ghi vào `LINKS.discord`), và đặt hai secret `DISCORD_WEBHOOK_URL` (`release.yml` báo bản mới) và `DISCORD_DEVLOG_WEBHOOK_URL` (`devlog.yml`). Chạy lại nhiều lần vẫn an toàn. Thiếu secret thì bước báo Discord tự bỏ qua.

## Mỗi lần ra bản mới

1. `/release` như cũ: Release được tạo và Discord tự nhận thông báo.
2. Devlog: chạy workflow Devlog để đăng lên Discord, rồi dán cùng nội dung vào mục Devlog của trang itch.io (itch không có API đăng bài).
