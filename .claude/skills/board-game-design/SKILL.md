---
name: board-game-design
description: Quy tắc thiết kế giao diện board game của OV Board Game - bìa hộp, hiệu ứng lấy và mở hộp, tờ hướng dẫn sách lật, xem công dụng lá bài. Dùng khi thêm game mới, vẽ hoặc sửa bìa hộp, viết luật và mô tả lá bài, sửa tờ hướng dẫn, thêm hiệu ứng, hoặc khi người dùng yêu cầu giao diện "bắt mắt", "giống board game thật".
---

# Thiết kế giao diện board game

Đích đến: cảm giác như chơi board game thật trên một máy chuyền tay. Chữ giao diện và chú thích code viết tiếng Việt. Yêu cầu sản phẩm ở `docs/prd.md`, kiến trúc ở `CLAUDE.md`.

## Nguyên tắc chung

- Người chơi tự thao tác (lắc, kéo, nặn, lật), máy chỉ làm sổ sách. Mỗi người một góc máy với nút riêng.
- Chơi offline: không tải ảnh, chữ hay thư viện từ ngoài lúc chạy.
- Không dùng tên hay hình của board game thương mại.
- Bài úp vẫn úp: thứ gì mới thêm (xem công dụng, hiệu ứng) không được lộ bài của người khác.
- Dùng được ở điện thoại dọc (375×812), điện thoại ngang (812×375) và tablet.

## Bìa hộp (`app/covers.tsx`)

Mỗi game một mục trong `ART`, khoá là `slug`, khung 230×290. Thiếu thì ra bìa chữ trơn, nên game mới phải vẽ bìa.

Làm:
- SVG vẽ tay theo lối tranh in mộc bản: mảng màu phẳng, viền mực (`line`), chữ tên to lệch bóng (`Title`).
- Một hình chính to, nói ngay game chơi gì; được phép tràn mép.
- Mỗi bìa một bố cục riêng: đổi chỗ đặt tên, góc nhìn, nền. Đặt cạnh các bìa khác không được trông như cùng một khuôn.
- Ít màu, lấy từ bảng màu đầu file. Dùng lại `Card`, `Die`, `Pawn`, `Suit`, `Rays`.

Tránh (trông như "AI slop"):
- Emoji làm hình chính, ảnh do AI tạo, ảnh tải về.
- Chuyển màu bóng bẩy, phát sáng, hiệu ứng kính.
- Một biểu tượng nhỏ đặt giữa nền một màu.

Bẫy đã gặp:
- Góc dưới phải (khoảng x 170–225, y 259–281) là tem số người, đừng để chữ hay hình quan trọng ở đó.
- Toạ độ tính bằng `Math.sin`/`cos` phải `Math.round`, không thì lệch giữa bản dựng sẵn và trình duyệt (lỗi hydration).
- Không dùng `id` trong SVG: cùng một bìa xuất hiện nhiều lần trên trang.

## Lấy hộp và mở hộp (`app/box-fx.tsx`)

- `PullBox`: hộp rời kệ, bay ra giữa màn, lật sang mặt sau. `OpenBox`: nắp nhấc lên, lộ đồ bên trong, rồi mới bày bàn.
- Hiệu ứng ngắn (dưới 2 giây), chạm để bỏ qua.
- Máy bật "giảm chuyển động" thì bỏ hẳn hiệu ứng (`still()`), thao tác vẫn chạy.
- Liên kết vẫn mở được tab mới bằng Ctrl/⌘/Shift.

## Tờ hướng dẫn (`app/guide.tsx`)

- Sách lật, tự chia trang bằng cách đo nội dung (`lib/share/paginate.ts`). Nội dung đủ một trang thì không hiện nút lật.
- Vuốt, nút ‹ ›, phím mũi tên; thẻ đánh dấu chương: Cách chơi, Từng lá bài, Luật nhà mình.
- Luật là các bước ngắn, mỗi bước một ý. Câu dạng `Đêm: …` được tách chữ đầu làm tiêu đề.
- Phần mô tả từng lá để riêng, không nhồi vào luật.
- Luật phải khớp `lib/<game>/rules.ts`. Cờ cá ngựa sửa cả `README.md` và `rulesText`.

## Hình trên lá (`app/card-art.tsx`)

- Không dùng emoji trên lá. Mỗi lá một hình trong `G` (khung 48×48, cùng bảng màu và viền mực với bìa), đặt bằng `<Glyph n=… />`; kiểu `GlyphName` bắt lỗi tên sai.
- Lá Tây vẽ ở `app/cards.tsx`: chỉ số góc trên trái giữ nguyên để nặn bài đọc được, chất xếp theo số, J/Q/K là chân dung (`Court`).
- Icon trong `lib/` chỉ để luật dùng; giao diện ánh xạ sang hình vẽ.

## Công dụng lá bài (`app/card-info.tsx`)

Game có lá chức năng (kể cả vai bài như ma sói) phải cho xem công dụng từng lá:

1. Khai báo danh sách `CardDoc` (`name`, `note`, `icon`, `color`, `tag` là số lá hoặc giá, `group` là tiêu đề nhóm).
2. Bọc game trong `<CardDocs.Provider value={DOCS}>`: tờ hướng dẫn tự có chương "Từng lá bài".
3. Truyền `info` cho `Face` để có dấu **?**; chỗ không phải lá (tên nhân vật, biểu tượng trang bị) dùng `CardAsk`.

- Dấu **?** là nút riêng: chạm lá vẫn là đánh hay chọn lá.
- `note` viết đúng theo `rules.ts`, nói cả ngoại lệ (khi nào không đánh được, chơi 2 người khác gì).
- Dữ liệu lá đã có cấu trúc thì sinh mô tả từ dữ liệu (xem `app/ky-quan/docs.ts`), khỏi chép tay.

## Kiểm tra trước khi xong

```bash
pnpm exec tsc --noEmit
pnpm test
pnpm run build
```

Rồi xem thật trong trình duyệt:
- Bìa: xếp cạnh nhau cả tủ, soi chữ đè hình ở cỡ kệ trên điện thoại.
- Tờ hướng dẫn: lật hết các trang ở khổ dọc và ngang, không trang nào phải cuộn (trừ Luật nhà mình).
- Hiệu ứng: nếu `matchMedia('(prefers-reduced-motion: reduce)')` là `true` thì hiệu ứng bị bỏ qua; nói rõ với người dùng là chưa xem được, đừng coi như đã thử.
- Trong worktree mới, lỗi `Can't resolve '@boardgame.io/p2p'` là do `node_modules` cũ: `pnpm install --offline --frozen-lockfile`.

## Tham khảo

- https://brandonthegamedev.com/how-to-make-a-beautiful-board-game-box/
- https://herotime1.com/academy/design/how-to-write-a-rulebook-that-doesnt-make-players-cry/
- https://herotime1.com/design/how-to-design-effective-reference-cards-for-your-board-game/
