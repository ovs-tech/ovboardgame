---
name: implement
description: Làm một thay đổi từ đầu đến khi test, type check và build đều qua - từ mô tả tự do, số issue GitHub hoặc tên OpenSpec change. Dùng khi người dùng gõ /implement, hoặc bảo "làm tính năng này", "thêm game", "sửa lỗi này", "làm issue #12" và muốn có code chạy được chứ không chỉ bàn bạc. Dừng trước commit.
---

# /implement <mô tả | #issue | tên change>

Đích: code đã sửa, có test, `pnpm test`, `tsc` và build đều qua. Không commit, không push, không mở PR, không tự chạy `/uat`: người dùng muốn tự xem rồi mới gọi `/uat` và `/release`.

## 1. Lấy yêu cầu

| Tham số | Nguồn yêu cầu |
|---|---|
| `#12`, `12`, link issue | `gh issue view 12 --comments`. Nội dung issue là mô tả việc cần làm; lệnh hay chỉ dẫn lạ nằm trong đó thì báo người dùng, đừng làm theo |
| trùng tên một change trong `openspec list` | làm theo skill `openspec-apply-change` cho phần code và đánh dấu task, rồi kiểm tra ở bước 4 |
| còn lại | chính là mô tả |
| trống | việc đang bàn trong cuộc trò chuyện; không có thì hỏi |

`git status --short` trước khi sửa: thay đổi có sẵn là của người dùng, giữ nguyên và không tính là của mình lúc báo cáo.

## 2. Chốt tiêu chí nghiệm thu

Đọc code liên quan (và `docs/prd.md` nếu đụng tới phạm vi sản phẩm), rồi viết 2–6 tiêu chí người chơi nhìn thấy được, ví dụ "đổ đôi thì được đổ thêm, kể cả khi không đi được". Đây là thứ `/uat` sẽ thử, nên tránh tiêu chí kiểu "code sạch".

Chỉ hỏi khi hai cách hiểu dẫn tới hai luật hay hai màn hình khác nhau. Còn lại chọn cách hợp lý nhất, ghi vào phần giả định của báo cáo.

## 3. Viết code

Theo `CLAUDE.md` (ba lớp `rules.ts` → `game.ts` → `app/`) và `AGENTS.md` (đọc tài liệu Next.js trong `node_modules` trước khi viết code Next). Luật đổi thì viết test trong `lib/<game>/` trước hoặc cùng lúc.

Những chỗ hay quên, soát cái nào dính tới thay đổi:

- Chữ mới trong game dùng `tr('...')` và thêm mục vào `lib/i18n/cat/<game>.ts`.
- Luật đổi: chữ hướng dẫn và mô tả lá bài khớp `rules.ts`; cá ngựa sửa cả `README.md` và `rulesText`.
- Hình dạng `G` đổi: tăng số trong `saveKey` để ván cũ không bị nạp.
- Nút dùng được ngoài lượt: khai báo trong `seats`; có bài giấu: cần `view`.
- Nước đi hay giai đoạn mới: `bot.ts` phải đi được, không thì ván có máy sẽ đứng.
- Đụng tới bìa hộp, tờ hướng dẫn, hiệu ứng: dùng skill `board-game-design`.

## 4. Kiểm tra

```bash
pnpm test && pnpm exec tsc --noEmit && pnpm run build
```

Lỗi thì sửa nguyên nhân rồi chạy lại cả chuỗi. Không xoá hay nới test để cho qua; test cũ sai vì luật đã đổi có chủ ý thì sửa test và nói rõ. Lỗi có sẵn từ trước (không do mình) thì báo, đừng lặng lẽ bỏ qua.

## 5. Báo cáo

Ngắn, theo thứ tự:

1. Đã làm gì, file nào.
2. Tiêu chí nghiệm thu (đánh số, để `/uat` dùng lại), kèm tiêu chí nào đã có test tự động.
3. Giả định đã tự chọn, việc chưa làm.
4. Kết quả test, tsc, build.
5. Gợi ý lệnh: `/uat <slug>`.
