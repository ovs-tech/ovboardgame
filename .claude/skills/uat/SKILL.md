---
name: uat
description: Chơi thử trong trình duyệt như người thật để nghiệm thu một game hay một thay đổi, rồi báo đạt/không đạt kèm ảnh chụp. Dùng khi người dùng gõ /uat, hoặc bảo "nghiệm thu", "chơi thử", "test trên trình duyệt", "kiểm tra xem chạy đúng chưa", kể cả khi test tự động đã qua.
---

# /uat [slug game | tên change | mô tả]

Test tự động chỉ chứng minh luật; `/uat` chứng minh người ngồi trước máy chơi được. Chỉ quan sát và báo cáo, **không sửa code**: thấy lỗi thì ghi lại, thử tiếp các kịch bản khác, cuối cùng hỏi người dùng có muốn sửa không.

## 1. Thử cái gì

- Có tham số: game hoặc tính năng đó.
- Trống: tiêu chí nghiệm thu của `/implement` trong cuộc trò chuyện; không có thì suy từ `git diff` và các commit chưa vào `main`.
- Không có gì để suy: hỏi.

Viết danh sách kịch bản trước khi mở trình duyệt, mỗi kịch bản một kết quả mong đợi lấy từ yêu cầu và luật (`lib/<game>/rules.ts`, mục luật trong game), không lấy từ cái màn hình đang hiện. Luôn có:

- Mở hộp → chơi → hết ván → chơi lại.
- Từng tiêu chí của thay đổi, gồm cả nước không hợp lệ (phải bị từ chối).
- Tải lại trang giữa ván: ván còn nguyên.
- Một ván có máy chơi thay (nếu game hỗ trợ): máy đi được, ván không đứng.
- Game có bài giấu: bài người khác không lộ.

## 2. Mở app

`preview_start` với `{name: "dev"}` (cổng 3000), vào `/<slug>/`. Đặt `localStorage.setItem('ovbg.lang', 'vi')` rồi tải lại để nhãn khớp mã nguồn.

Ván dở lưu ở `ovbg.<slug>.vN` (xem `saveKey` trong `app/games.ts`) cùng các khoá đuôi `_state`, `_initial`, `_log`, `_metadata`. Muốn ván mới thì dùng menu ☰ trong game, hoặc xoá đúng các khoá của game đang thử.

Ô trên bàn SVG thường không có trong `read_page`/`find`: chụp màn hình rồi bấm theo toạ độ, chụp lại để xác nhận.

Bản dev không có service worker. Thay đổi đụng tới offline, cập nhật bản mới hay `manifest` thì phải thử trên `pnpm run build` + `pnpm start`.

## 3. Chơi

Chơi bằng thao tác thật: bấm, kéo quân (`left_click_drag`), giữ để nặn bài. Gọi thẳng hàm hay sửa `state` bằng JavaScript thì không kiểm được gì; JavaScript chỉ để đọc.

- Xúc xắc: bấm vào cốc là đổ. Đợi hoạt cảnh (~1 giây) và lượt máy (1,5–2,5 giây; đêm ma sói 4–8 giây) trước khi kết luận là đứng.
- Cần một thế cờ khó gặp (sắp thắng, hết bài): được sửa `G` trong khoá `..._state` rồi tải lại, sau đó chơi tiếp bằng thao tác thật. Ghi trong báo cáo là thế dựng sẵn.
- Sau mỗi kịch bản đọc `read_console_messages` (lỗi, cảnh báo hydration). Log giữ cả lỗi của lần tải trước; cảnh báo `navigator.vibrate` bị chặn là bình thường.

## 4. Màn hình

Thử ít nhất điện thoại dọc 375×812, điện thoại ngang 812×375 và tablet 1024×768: không chữ đè, không phải cuộn khi đang chơi, nút của người ngồi phía nào quay về phía đó. Xong thì trả viewport về `desktop`.

Máy bật "giảm chuyển động" thì hiệu ứng bị bỏ qua: nói là chưa xem được hiệu ứng.

Phòng nhiều máy cần internet (máy chủ PeerJS của dự án) và hai tab: chỉ thử khi thay đổi đụng tới phòng; không kết nối được thì ghi **chưa thử**, không phải đạt.

## 5. Báo cáo

Câu đầu: đạt hay không, mấy kịch bản.

| # | Kịch bản | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|---|

Kết quả là **đạt**, **không đạt** hoặc **chưa thử** (kèm lý do). Chỉ ghi đạt khi đã tận mắt thấy. Mỗi lỗi kèm: các bước tái hiện, khổ màn hình, ảnh chụp.

Cuối cùng là mục **Cần người thật thử**: cảm giác kéo, lắc, nặn trên màn cảm ứng, rung và âm thanh, độ vui, cân bằng luật. Chỉ liệt kê mục dính tới thay đổi này.
