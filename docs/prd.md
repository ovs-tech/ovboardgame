# Project Requirements Document: OV Board Game

## Tóm tắt

**OV Board Game là webapp gom nhiều board game vào một chiếc điện thoại hoặc tablet.** Một người mở máy, rủ cả nhóm và chơi ngay, không cần mang hộp game.

| Hạng mục | Nội dung |
|---|---|
| Sản phẩm | Web tĩnh, cài được như app (PWA), chơi offline |
| Người làm game | Chủ dự án, người dùng không tự tạo game |
| Hiện trạng | Nền tảng chạy được, có 33 game, danh sách ở mục 5.2 |
| Việc kế tiếp | Deploy HTTPS và chơi thử với người thật |

## 1. Bối cảnh

Board game vui nhưng cồng kềnh: phải mang theo, bày ra, giữ đủ quân và thống nhất luật. Dự án thay cả tủ game bằng một chiếc máy có sẵn trong túi.

Nhu cầu này là giả thuyết, chưa được kiểm chứng.

## 2. Mục tiêu

1. Rủ là chơi được: từ lúc mở web đến lượt đầu dưới 30 giây.
2. Cảm giác như chơi thật: tự lắc xúc xắc, tự kéo quân, tự nặn bài, mỗi người một góc máy với nút riêng. Máy chỉ làm phần sổ sách (tính điểm, tiền, qua lượt).
3. Thêm game mới mà không phải viết lại nền tảng.
4. Hướng tới tệp người chơi rộng và có khả năng lan truyền.

## 3. Đối tượng

- **Người chơi:** nhóm 2–4 người ngồi cạnh nhau, không cần biết công nghệ.
- **Chủ máy:** người rủ, chọn game và số người.
- **Chủ dự án:** thiết kế, phát triển và vận hành.

## 4. Phạm vi

**Trong phạm vi**
- Tủ game và các board game chơi chung một máy
- Game mà mọi người đều thấy toàn bộ bàn chơi
- Game bài chung một máy: bài úp, chủ bài tự nặn hoặc cầm lên xem
- Game dân gian hoặc tự thiết kế
- Phòng nhiều máy cho nhóm ngồi cạnh nhau, một máy làm chủ phòng (tất cả game đều chơi được kiểu này; lúc vào phòng cần internet, máy chủ bắt tay của PeerJS thấy địa chỉ IP)

**Ngoài phạm vi**
- Chơi từ xa qua internet, ghép phòng với người lạ
- Công cụ cho người dùng tự tạo game
- Game bài đặt tiền
- Tài khoản, đăng nhập, backend
- Tên và hình ảnh của board game thương mại

## 5. Yêu cầu chức năng

### 5.1 Nền tảng (áp dụng cho mọi game)

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| F1 | Trang chủ liệt kê các game | Đã có |
| F2 | Chọn số người và bắt đầu, không nhập tên | Đã có |
| F3 | Cho biết đang tới lượt ai, chỉ cho chạm vào nước đi hợp lệ | Đã có |
| F4 | Người chơi tự kéo quân để đi, máy tự qua lượt khi không có nước | Đã có |
| F5 | Lưu ván, tải lại trang vẫn chơi tiếp | Đã có |
| F6 | Báo người thắng và cho chơi lại ngay | Đã có |
| F8 | Máy chơi thay người thiếu | Đã có |
| F9 | Hiện phiên bản, tự cập nhật khi có release | Đã có |
| F10 | Biên bản cuối ván để gửi nhóm chat, mã QR rủ người mới (cá ngựa, ma sói) | Đã có |
| F11 | Tem số ván và kỷ lục trên kệ, chỉ lưu trong máy | Đã có |
| F12 | Gửi luật nhà cờ cá ngựa bằng link hoặc mã QR | Đã có |
| F7 | Chơi được khi mất mạng sau lần tải đầu | Đã có, cần HTTPS |

### 5.2 Game

| Game | Người chơi | Ưu tiên | Trạng thái |
|---|---|---|---|
| Cờ cá ngựa | 2–4 | P0 | Đã có, chờ chơi thử |
| Cờ cá ngựa chế độ nhanh (2 ngựa) | 2–4 | P1 | Đã có, bật trong cài đặt |
| Cờ tỉ phú: mua đất, địa danh Việt Nam, máy làm ngân hàng | 2–4 | P2 | Đã có, chờ chơi thử |
| Cờ vua, cờ tướng | 2 | P2 | Đã có |
| Tiến lên, xì lát | 2–4 | P2 | Đã có, chờ chơi thử |
| Bài cào 3 lá | 2–6 | P2 | Đã có, chờ chơi thử |
| Phỏm, mậu binh | 2–4 | P2 | Đã có, chờ chơi thử |
| Cát tê, liêng, xì tố (tố bằng điểm ảo) | 2–6 | P2 | Đã có, chờ chơi thử |
| Ma sói (25 vai, máy làm quản trò) | 5–18 | P2 | Đã có, chờ chơi thử |
| Nội gián (giấu phe, bỏ phiếu lập đội đi phi vụ) | 5–10 | P2 | Đã có, chờ chơi thử |
| Ô ăn quan, lô tô, rút gỗ | 2–6 | P2 | Đã có, chờ chơi thử |
| Bài sắc màu, bom hẹn giờ, đấu súng miền biên | 2–7 | P2 | Đã có, chờ chơi thử |
| Lát gạch, thợ ngọc, ghép đất, đảo khai hoang, kỳ quan | 2–6 | P2 | Đã có, chờ chơi thử |
| Mật danh, tranh mộng | 3–8 | P2 | Đã có, chờ chơi thử |
| Game tự thiết kế: mâm cơm nhà, phố chợ, giữ ải, mật thám, thắp đèn | 2–6 | P2 | Đã có, luật cần chơi thử để cân bằng |
| Trừ yêu: phiêu lưu hợp tác, cả đội đánh quái và hạ trùm | 2–4 | P2 | Đã có, chờ chơi thử |

Âm thanh, rung và hoàn tác nước đi là P1.

## 6. Yêu cầu phi chức năng

| Mã | Yêu cầu |
|---|---|
| N1 | Dùng tốt trên màn điện thoại và tablet, cả iOS lẫn Android |
| N2 | Giao diện tiếng Việt |
| N3 | Lượt thường cần 1 chạm, tối đa 2 |
| N4 | Không thu thập dữ liệu cá nhân |
| N5 | Luật game là hàm thuần, tách khỏi giao diện và có test |
| N6 | Host được trên dịch vụ web tĩnh bất kỳ |

N1 chưa được thử trên máy thật.

## 7. Kiến trúc và ràng buộc

- Next.js (xuất tĩnh), React, TypeScript
- boardgame.io quản lý lượt, xúc xắc và kết thúc ván
- localStorage để lưu ván, service worker để chơi offline
- boardgame.io chưa có bản mới từ cuối 2022

**Quy trình thêm một game**
1. Viết luật trong `lib/<game>/` kèm test
2. Khai báo game cho boardgame.io, dùng lại `lib/use-local-match.ts`
3. Dựng giao diện trong `app/<game>/`
4. Thêm vào danh sách ở `app/page.tsx`

## 8. Mốc dự án

| Mốc | Kết quả bàn giao | Điều kiện qua mốc |
|---|---|---|
| M1. Nền tảng và game đầu | Code chạy được, test qua | Đã đạt |
| M2. Chơi thử | Bản deploy HTTPS, ghi chép từ 5 nhóm chơi | 4/5 nhóm chơi hết ván, 3/5 muốn chơi lại |
| M3. Chỉnh trải nghiệm | Chế độ nhanh, sửa lỗi từ M2 | Ván 4 người không bị chê dài |
| M4. Game thứ hai | Game mới trên cùng nền tảng | Không phải sửa lõi để thêm game |

Chưa có thời hạn cam kết. Ngưỡng ở M2 là đề xuất.

## 9. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Nhóm chơi không chịu chụm vào một màn hình nhỏ | Kiểm chứng ở M2, cân nhắc ưu tiên tablet |
| Ván quá dài (ước tính 30 phút với 4 người) | Chế độ nhanh |
| Game quen thuộc khó tạo trend | Game thứ hai cần có điểm khác biệt rõ |
| Vướng bản quyền | Chỉ dùng game dân gian hoặc tự thiết kế |
| Thư viện lõi ngừng phát triển | Luật tách riêng nên thay được |

## 10. Câu hỏi mở

- Dự án cho vui hay để kiếm tiền?
- Nhắm nhóm nào trước: bạn bè, gia đình hay đồng nghiệp?
- Luật cờ cá ngựa hiện tại có đúng ý không? Xem `README.md`.
