# OV Board Game

Cả tủ board game trong một chiếc máy, không cần backend: cờ cá ngựa, cờ tỉ phú, cờ vua, cờ tướng, tiến lên, xì lát (xì dách), bài cào, phỏm, mậu binh, cát tê, liêng, xì tố, ma sói, ô ăn quan, lô tô, rút gỗ, bài sắc màu, bom hẹn giờ, đấu súng miền biên, lát gạch, thợ ngọc, mật danh, tranh mộng, ghép đất, đảo khai hoang, kỳ quan, mâm cơm nhà, phố chợ, giữ ải, mật thám, thắp đèn, nội gián, cờ caro, bắn thuyền. Luật của từng game hiện ở mục "Luật đang dùng" trong game.

## Chạy

```bash
pnpm install
pnpm run dev     # http://localhost:3000
pnpm test        # test luật các game
pnpm run build   # xuất web tĩnh vào out/
pnpm start       # phục vụ thử thư mục out/
```

Có thể cho máy chơi thay một hoặc vài người (chọn ở màn bắt đầu), kể cả khi chơi nhiều máy: máy chủ phòng đi thay cho các ghế máy. Ma sói, nội gián, mật danh và tranh mộng cũng có máy: ma sói làm việc ban đêm của vai mình, mật danh chơi cả đội Xanh. Số phiên bản hiện ở tủ game; khi có bản mới app tự tải lại, ván đang chơi vẫn còn.

Deploy `out/` lên bất kỳ hosting tĩnh nào (S3 + CloudFront, Vercel...). Chơi offline và "Thêm vào màn hình chính" cần HTTPS.

Cộng đồng (Discord, itch.io, Ko-fi) và thông báo release/devlog lên Discord: xem `docs/community.md`.

## Cấu trúc

- `lib/ca-ngua/rules.ts`: luật, hàm thuần, muốn đổi luật thì sửa ở đây
- `lib/ca-ngua/game.ts`: định nghĩa game cho [boardgame.io](https://boardgame.io/) (lượt, xúc xắc, kết thúc)
- `lib/use-local-match.ts`: chơi một máy và lưu ván, dùng lại cho game mới
- `lib/ca-ngua/board.ts`: toạ độ bàn cờ
- `app/ca-ngua/`: giao diện
- `app/page.tsx`: kệ game, danh sách ở `app/games.ts`
- `app/box.tsx`: mặt sau hộp, tờ hướng dẫn, khung bàn chơi (design ở `docs/design/`)
- `lib/turn-game.ts`, `app/shell.tsx`: khung chung cho các game ngoài cá ngựa
- `app/grid-game.tsx` (cờ vua, cờ tướng)
- `app/hand.tsx` (bài cầm tay), `app/betting-game.tsx` và `lib/betting.ts` (tố điểm cho liêng, xì tố), `lib/poker.ts`, `lib/three.ts` (so bộ bài)
- `app/peek.tsx` (bài riêng úp/mở và lá bài chữ cho các game tự làm)
- `app/table.tsx` (chỗ ngồi từng góc), `app/dice.tsx` (xúc xắc 3D), `app/drag.ts` (kéo quân), `app/cards.tsx` (nặn bài)

## Khoe ván và rủ thêm người

- Cờ cá ngựa: đá ngựa thì có màn "ĐÁ!", hết ván có biên bản kèm danh hiệu, mã QR và nút gửi vào nhóm chat.
- Ma sói: hết ván có biên bản từng đêm.
- Kệ game đóng tem số ván đã chơi và ghi kỷ lục, chỉ lưu trong máy.
- Luật nhà cờ cá ngựa gửi được bằng link hoặc mã QR (`/ca-ngua/?luat=...`).

## Luật mặc định cờ cá ngựa

- Đổ 1 hoặc 6 để ra quân, và được đổ thêm lượt (kể cả khi không đi được).
- Không nhảy qua ngựa khác. Đến đúng ô của đối phương thì đá về chuồng.
- Phải đi vừa đúng tới cửa chuồng, không đi vòng thứ hai.
- Từ cửa chuồng hoặc trên thang: đổ đúng số bậc muốn lên, không vượt ngựa phía trên.
- Thắng khi 4 ngựa đứng ở bậc 3, 4, 5, 6.

## Cài đặt (chọn trước khi bắt đầu ván)

- Kiểu chơi: đặt giữa bàn, ngồi hai bên (máy nằm ngang), hoặc dùng nút trên TV/laptop (◀ ▶, Enter, Esc). Một mình với máy thì được đi lại nước vừa rồi.
- Đi ngựa: tự kéo (mặc định) hoặc tự đi khi chỉ có một nước.
- 1 hoặc 2 xí ngầu. 2 viên: một ngựa đi tổng hai viên; ra quân và đổ thêm khi đôi hoặc 1+6; đổ dư thì dừng ở cửa chuồng.
- Ra quân chỉ bằng 6 (2 viên: chỉ đôi).
- Được nhảy qua ngựa khác.
- Chơi nhanh: 2 ngựa đứng ở bậc 5, 6 là thắng.
- Cho hoặc không cho đá ngựa ở ô xuất quân.
