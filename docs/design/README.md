# Design UI

Phác thảo cho tablet (1180×820), chỉ để tham khảo, không nằm trong bản build.

- `index.html`: mở bằng trình duyệt để xem cả 17 màn hình.
- `screens/`: từng màn hình, chụp lại thành HTML tĩnh (không script, không nhúng font, các nút không bấm được).

| Màn hình | Trong app |
|---|---|
| 1. Kệ game | `app/page.tsx` |
| 2. Mặt sau hộp | `app/box.tsx` (`BoxBack`) |
| 3. Bàn chơi A, bốn góc | `app/ca-ngua/game.tsx`, kiểu "Bốn góc" |
| 4. Tờ hướng dẫn và luật nhà | `app/box.tsx` (`Guide`) |
| B. Ngồi hai bên | kiểu "Hai bên" (chỉ khi máy nằm ngang) |
| C. Một mình với máy | tự chọn khi chỉ có 1 người |
| D. Chuyền tay, bài giấu | chưa làm: design ghi là ví dụ cho game bài tương lai |
| E. Laptop / TV | kiểu "Dùng nút": ◀ ▶ chọn ngựa, Enter đổ / đi, Esc cất hộp |
| Ma sói 1–4: chia vai, đêm, ngày, bỏ phiếu | `app/ma-soi/` |
| Quảng bá 1. Cao trào | `app/ca-ngua/report.tsx` (`KickSplash`) |
| Quảng bá 2. Biên bản ván + QR | `app/ca-ngua/report.tsx` (`GameReport`) |
| Quảng bá 3. Biên bản ma sói | `app/ma-soi/report.tsx` |
| Quảng bá 4. Tem và kỷ lục | tem và tờ kỷ lục ngay trên kệ, `app/page.tsx` |
| Quảng bá 5. Chia sẻ luật nhà | `app/ca-ngua/invite.tsx` |

## Màu và chữ

- Nền gỗ `#2a1d16`, giấy `#f8efe0`, vàng `#e8c98a`, đỏ nhấn `#b83b3f`.
- Màu người chơi: `#c9363b`, `#24784a`, `#a86f00`, `#2f63b5`.
- Tiêu đề Baloo 2 (800), nội dung Be Vietnam Pro.

## Chỗ làm khác design

- Không nhập tên (PRD F2) nên "Lan, Nam…" là "Người 1, 2…", "Luật nhà Tổ 3" là "Luật nhà mình".
- Màn "ĐÁ!" tự đóng sau 4 giây để khỏi phải chạm thêm.
- "Diễn sâu nhất" máy không chấm được nên để làng tự chọn.
- "Tủ game nhà mình" không làm màn riêng: "Cất hộp" về kệ, tem và kỷ lục nằm ở đó.

- Kệ có đủ 12 game thật (design vẽ 3 hộp) và nút số người tới 6.
- "Bộ luật" và "Số ngựa mỗi người" là cùng một tuỳ chọn trong luật nên gộp làm một.
- Xúc xắc giữ kiểu 3D lắc rồi thả (PRD: cảm giác như chơi thật) thay cho nút chạm hiện số.
