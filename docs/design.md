# Thiết kế: cấu trúc, design token và UI bắt buộc

Áp cho mọi game. Yêu cầu sản phẩm ở `docs/prd.md`, hành vi chi tiết ở `openspec/specs/`, quy tắc vẽ bìa, lá bài và tờ hướng dẫn ở skill `board-game-design`. `docs/design/` là phác thảo tham khảo ban đầu.

## 1. Cấu trúc

### 1.1 Ba lớp của một game

```
lib/<game>/rules.ts   luật thuần trên State
lib/<game>/game.ts    bọc boardgame.io: ngẫu nhiên, quyền đi, view
lib/<game>/bot.ts     máy chơi thay (brain)
app/<game>/           giao diện React
```

Lớp sau chỉ phụ thuộc lớp trước.

### 1.2 Cây màn hình

```
RootLayout (font, skin, ngôn ngữ, service worker, hỏi tên)
├── Kệ game                     app/page.tsx
│   └── Ván đang dở             app/unfinished.tsx (dải chơi tiếp, danh sách)
└── Trang game                  Shell hoặc RoomScreen
    ├── Mặt sau hộp             BoxBack
    │   └── Tờ hướng dẫn        Guide
    └── Bàn chơi                Frame
        ├── Cảnh nền            .scene
        ├── Thanh trên          menu · nhật ký hoặc tên game
        ├── Vùng bàn            Fit > Table (ghế + giữa bàn)
        └── Lớp phủ             menu, hướng dẫn, điều khiển, biên bản
```

### 1.3 Phần dùng chung

| Việc | Dùng |
|---|---|
| Chơi một máy, lưu ván | `app/shell.tsx`, `lib/use-local-match.ts` |
| Phòng nhiều máy | `app/net.tsx`, `lib/net-match.ts` |
| Khung và menu | `app/box.tsx` (`Frame`), `app/pause.tsx` |
| Chỗ ngồi | `app/table.tsx` |
| Xúc xắc, kéo quân, bài | `app/dice.tsx`, `app/drag.ts`, `app/cards.tsx`, `app/pile.tsx` |
| Máy chơi | `app/bot.tsx` |
| Nhật ký, biên bản, lỗi | `app/log.tsx`, `app/game-report.tsx`, `app/error-popup.tsx` |

## 2. Design token

### 2.1 Màu (`:root` trong `app/globals.css`)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--wood` | `#2a1d16` | Nền app |
| `--wood-2` | `#3d2c22` | Nút và mảng trên nền gỗ |
| `--paper` | `#f8efe0` | Chữ trên nền tối; nền tấm giấy (mặt sau hộp, menu, hộp thoại) |
| `--ink` | `#2a1d16` | Chữ trên giấy |
| `--muted` | `#6f6252` | Chữ phụ trên giấy |
| `--line` | `#cdbb9c` | Viền trên giấy |
| `--gold` | `#e8c98a` | Viền nổi, mục đang chọn, nút phụ |
| `--accent` | `#b83b3f` | Nút chính, tiêu đề hộp thoại |
| `--accent-soft` | `#fbe4e4` | Nền mục đang chọn trên giấy |

Màu chưa thành token nhưng dùng lặp lại: viền mực lá bài `#22160f`, mặt lá `#fbf4e2`, giấy sáng `#fffaf0`, vàng chọn lá và ghế mặc định `#f5d90a`.

- Màu người chơi: `#c9363b`, `#24784a`, `#a86f00`, `#2f63b5`. Ghế nhận màu qua biến `--seat`.
- Màu hộp (`--box`, `app/games.ts`): `#b83b3f`, `#2f7d55`, `#35619c`, `#7a4a86`, `#9a6a14`, `#27737a`, `#2c4a75`.
- Lớp mờ sau hộp thoại: `#1a110ccc`.

### 2.2 Chữ

| Token | Font | Dùng cho |
|---|---|---|
| `--display` | Baloo 2, đậm 800 | Tiêu đề, tên ghế, nút lớn |
| `--font-body` | Be Vietnam Pro 400, 600, 700 | Nội dung |

Font tải lúc build bằng `next/font`, không lấy từ ngoài lúc chạy. Cỡ thường dùng: tiêu đề hộp thoại 24px, trạng thái ghế 17px, tên ghế 14px, chú thích 12–13px.

### 2.3 Hình khối

| Loại | Giá trị |
|---|---|
| Bo góc | lá bài 7px · nút 12–16px · ghế 16px · tấm giấy 20–24px · viên thuốc 999px |
| Khoảng cách | 4, 6, 8, 12, 16, 20px |
| Vùng chạm | tối thiểu 44px, thường 48px; nút ở ghế cạnh bên được phép 36px vì thiếu chỗ |
| Bóng tấm nổi | `0 24px 60px #0009` |

### 2.4 Lớp và chuyển động

Thứ tự lớp (`z-index`): cảnh nền -1 · xúc xắc đang bay 20 · tờ hướng dẫn 22 · nhật ký 25 · dải báo lượt 29 · "máy đang tính", xem lá 30 · menu và cài đặt 35 · hiệu ứng hộp 40 · hộp báo lỗi dùng top layer của `<dialog>`.

Đi và đặt quân dùng lớp có sẵn trong `app/motion.css`: `drop`, `glide`, `slide`, `taken`, `draw`, `ripple`, `pop`, `block-in`. Hộp thoại dùng `fade` 0.15s và `rise` 0.2s. Thao tác trong ván dưới 0.5 giây (xúc xắc 1 giây). Mọi hoạt cảnh mới phải tắt được bằng `prefers-reduced-motion`, trừ khi người chơi bật "luôn diễn hiệu ứng" (`ovbg.fx`): CSS đặt trong `:root:not([data-fx])`, JavaScript hỏi `still()` (`app/box-fx.tsx`). Được, mất, bị loại của từng ghế do `app/seat-fx.tsx` diễn chung (đọc `scores`, `players[i]`, `alive` qua `lib/fx/changes.ts`): game mới giữ đúng tên trường thì có sẵn. Ký hiệu hàng hoá (xu, thóc, khiên…) vẽ bằng `icons()` (`app/goods.tsx`), không để emoji của máy.

### 2.5 Nút

| Lớp | Vai trò |
|---|---|
| `primary-btn` | Hành động chính của màn |
| `gold-btn` | Hành động phụ nổi bật (cất hộp, xem biên bản) |
| `outline-btn` | Hành động phụ |
| `chip` | Chọn một trong nhiều (`Chips`) |
| `big`, `big small` | Nút hành động ở ghế |

### 2.6 Skin

Skin (`app/skins/<id>.css`, gắn `[data-skin]`) chỉ đổi nền ngoài ván, kệ và viền quanh màn, bàn. Không đổi mặt bài, lưng bài hay chữ trên bàn.

## 3. UI bắt buộc ở mọi game

### 3.1 Trước ván

| Phần | Yêu cầu |
|---|---|
| Bìa hộp | SVG tự vẽ riêng (`app/covers.tsx`), viền theo màu `--box` |
| Mặt sau hộp | Tên, giới thiệu, thời lượng, số người, số máy, kiểu điều khiển, "Mở hộp", chơi nhiều máy |
| Tờ hướng dẫn | Cách chơi; thêm "Từng lá bài" nếu lá có chức năng; thêm "Luật nhà mình" nếu có tuỳ chọn |
| Hoạt hoạ điều khiển | Khai thao tác trong `GESTURES` (`lib/controls/controls.ts`) |

### 3.2 Trong ván

```
┌─────────────────────────────────┐
│ ☰        nhật ký / tên game     │  thanh trên
├─────────────────────────────────┤
│  ghế (xoay 180°)                │
│ ghế │      giữa bàn      │ ghế  │  Table trong Fit
│  ghế (chính diện)               │
└─────────────────────────────────┘
```

- Không cuộn trang: bàn nằm trong `100dvh`, to quá thì `Fit` thu lại (tối thiểu 0.55).
- Cảnh nền riêng trong `lib/scene/scenes.ts`, đủ tối để chữ sáng đạt tương phản 4.5.
- Mỗi người một ghế (`Table`), có tên từ `who(seat)`, màu `--seat`, `data-seat`, và nút của riêng mình.
- Ghế tới lượt được viền sáng (`.seat.active`); chơi với máy thì có thêm dải báo lượt.
- Trong phòng, ghế của máy này ở dưới, người khác ở trên; bài của mình mở sẵn, của người khác úp.
- Chỉ phần tử đi được mới nhận chạm; nước không hợp lệ không có tác dụng.
- Dòng trạng thái rỗng vẫn giữ chỗ để bàn không xê dịch khi đổi lượt.
- Game có diễn biến đáng theo dõi thì ghi nhật ký (`GameLog`).
- Lỗi chỉ hiện bằng `ErrorPopup`, không chen chữ lỗi vào trang.
- Phản hồi cho lắc, đi, đá, thắng bằng `feedback()` (tiếng và rung), tắt được.

### 3.3 Menu và cuối ván

| Phần | Yêu cầu |
|---|---|
| Menu ☰ | Chơi tiếp, hướng dẫn, điều khiển, âm thanh, ván mới, cất hộp; đổi tên ghế hoặc quản lý phòng. Ván một máy còn dở: dòng cất hộp tách "giữ ván" / "bỏ ván", không mở thêm lớp |
| Biên bản | Người hoặc phe thắng, một dòng mỗi ghế, thẻ kết quả, chơi tiếp, cất hộp |

### 3.4 Kích thước phải chạy được

Điện thoại dọc 375×812, điện thoại ngang 812×375 (`max-height: 500px`), tablet ngang 1180×820. Chừa `env(safe-area-inset-*)`.

### 3.5 Danh sách kiểm khi thêm game

- [ ] `rules.ts`, `game.ts` (có `view` nếu có thông tin giấu), `bot.ts`, giao diện, test
- [ ] Một dòng trong `GAMES` (có `added`) và `GESTURES`
- [ ] Bìa, cảnh nền, tên hộp đã dịch, chữ trong game qua `tr()`
- [ ] Biên bản đọc đúng người thắng và điểm
- [ ] Spec `openspec/specs/game-<slug>/`
- [ ] Đã xem ở ba kích thước, chơi một máy và trong phòng
