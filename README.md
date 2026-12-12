# OV Board Game

Cả tủ board game trong một chiếc máy. Game đầu tiên: **cờ cá ngựa** (2–4 người, một điện thoại hoặc tablet, không cần backend).

## Chạy

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # test luật cờ
npm run build    # xuất web tĩnh vào out/
npm start        # phục vụ thử thư mục out/
```

Deploy `out/` lên bất kỳ hosting tĩnh nào (S3 + CloudFront, Vercel...). Chơi offline và "Thêm vào màn hình chính" cần HTTPS.

## Cấu trúc

- `lib/ca-ngua/rules.ts`: luật, hàm thuần, muốn đổi luật thì sửa ở đây
- `lib/ca-ngua/game.ts`: định nghĩa game cho [boardgame.io](https://boardgame.io/) (lượt, xúc xắc, kết thúc)
- `lib/use-local-match.ts`: chơi một máy và lưu ván, dùng lại cho game mới
- `lib/ca-ngua/board.ts`: toạ độ bàn cờ
- `app/ca-ngua/`: giao diện
- `app/page.tsx`: tủ game

## Luật mặc định

- Đổ 1 hoặc 6 để ra quân, và được đổ thêm lượt (kể cả khi không đi được).
- Không nhảy qua ngựa khác. Đến đúng ô của đối phương thì đá về chuồng.
- Phải đi vừa đúng tới cửa chuồng, không đi vòng thứ hai.
- Từ cửa chuồng hoặc trên thang: đổ đúng số bậc muốn lên, không vượt ngựa phía trên.
- Thắng khi 4 ngựa đứng ở bậc 3, 4, 5, 6.

## Cài đặt (chọn trước khi bắt đầu ván)

- Đi ngựa: tự chạm (mặc định) hoặc tự đi khi chỉ có một nước.
- 1 hoặc 2 xí ngầu. 2 viên: một ngựa đi tổng hai viên; ra quân và đổ thêm khi đôi hoặc 1+6; đổ dư thì dừng ở cửa chuồng.
- Ra quân chỉ bằng 6 (2 viên: chỉ đôi).
- Được nhảy qua ngựa khác.
- Chơi nhanh: 2 ngựa đứng ở bậc 5, 6 là thắng.
- Cho hoặc không cho đá ngựa ở ô xuất quân.
