# Project Requirements Document: OV Board Game

## Tóm tắt

**OV Board Game là cả tủ board game trong một chiếc tablet.** Một người mở máy, rủ cả nhóm, chọn một hộp và chơi, với cảm giác như đang chơi board game thật.

| Hạng mục | Nội dung |
|---|---|
| Sản phẩm | Web tĩnh, cài được như app (PWA), chơi offline |
| Người làm game | Chủ dự án, người dùng không tự tạo game |
| Hiện trạng | Nền tảng chạy được, có 35 game, danh sách ở mục 5.2 |
| Việc kế tiếp | Deploy HTTPS và chơi thử với người thật |

## 1. Bối cảnh

Board game vui nhưng cồng kềnh: phải mang theo, bày ra, giữ đủ quân và thống nhất luật. Dự án thay cả tủ game bằng một chiếc máy.

Nhu cầu này là giả thuyết, chưa được kiểm chứng.

## 2. Mục tiêu

1. **Rủ là chơi được:** từ lúc mở app đến lượt đầu dưới 30 giây.
2. **Như chơi thật:** tự lắc xúc xắc, tự kéo quân, tự nặn bài. Máy làm phần sổ sách (tiền, điểm, qua lượt).
3. **Không thấy mình đang dùng web:** kệ, hộp, tờ hướng dẫn thay cho trang, menu và hộp thoại.
4. **Thêm game mới mà không sửa phần dùng chung.**
5. **Tệp người chơi rộng, có khả năng lan truyền.**

## 3. Đối tượng

- **Người chơi:** nhóm ngồi quanh máy, không cần biết công nghệ. Phần lớn game cho 2–4 người, bài cào tới 6, ma sói cần đông hơn.
- **Chủ máy:** người rủ, chọn game, số người và luật.
- **Chủ dự án:** thiết kế, phát triển và vận hành. Người chơi không tự tạo game.

## 4. Phạm vi

**Trong phạm vi**
- Game chơi chung một máy, gồm cả game bài úp và game ẩn vai
- Máy chơi thay người thiếu
- Game dân gian hoặc tự thiết kế
- Phòng nhiều máy cho nhóm ngồi cạnh nhau, một máy làm chủ phòng (tất cả game đều chơi được kiểu này; lúc vào phòng cần internet, máy chủ bắt tay của PeerJS thấy địa chỉ IP)

**Ngoài phạm vi**
- Chơi từ xa qua internet, ghép phòng với người lạ
- Công cụ cho người dùng tự tạo game
- Game bài đặt tiền
- Tài khoản, đăng nhập, backend
- Tên và hình ảnh của board game thương mại

## 5. Trải nghiệm

Bản phác thảo: [UI tablet](https://claude.ai/artifact/QFWEfsBoRh5euU48K3pT95). Đây là định hướng, **chưa đưa vào code**.

### 5.1 Luồng chính

Kệ game → rút hộp → mặt sau hộp → tờ hướng dẫn (nếu cần) → bày bàn → chơi → cất hộp.

| Màn | Yêu cầu | Ưu tiên |
|---|---|---|
| Kệ game | Hộp đứng trên kệ; ván đang dở nằm mở trên bàn | P0 |
| Mặt sau hộp | Số người, thời lượng, kiểu chơi hỗ trợ, nút "Mở hộp" | P0 |
| Tờ hướng dẫn | Hai mặt: *Cách chơi* và *Luật nhà*; mở được cả khi đang chơi; luật khoá khi ván bắt đầu | P0 |
| Lọc hộp | "Mấy người đang ngồi đây?": hộp hợp nhô ra, hộp khác mờ đi | P1 |
| Tìm hộp | Chỉ cần khi kệ có trên khoảng 10 hộp | P2 |

### 5.2 Kiểu điều khiển

Mỗi game khai báo các kiểu mình hỗ trợ. App tự chọn kiểu theo số người và loại game.

| Kiểu | Cách bố trí | Ưu tiên |
|---|---|---|
| Giữa bàn | Mỗi người một góc hoặc một cạnh, **nút riêng**, chữ xoay về phía người đó | P0 |
| Một mình | Nút dồn về một phía, hiện máy đang làm gì | P0 |
| Chuyền tay | Màn che, giữ để xem, thả là úp | P1 |
| Laptop / TV | Chọn, xác nhận, quay lại bằng phím hoặc remote | P2 |

Ngồi bốn góc hay ngồi hai bên là tuỳ chọn chỗ ngồi của kiểu giữa bàn.

### 5.3 Nguyên tắc chung cho mọi bàn chơi

- Nhìn là biết đang tới lượt ai.
- Luôn có lối "Cất hộp".
- Không dùng hộp thoại của trình duyệt, không cuộn trang khi đang chơi.
- Lời lẽ của bàn chơi: "Mở hộp", "Cất hộp", "Dọn bàn".
- Hoạt cảnh chuyển màn dưới 0,5 giây và chạm là bỏ qua.

## 6. Yêu cầu chức năng nền tảng

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| F1 | Trang chủ liệt kê game | Đã có, chưa theo dạng kệ |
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
| F8 | Hiện phiên bản, tự cập nhật khi có bản mới | Đã có |
| F9 | Âm thanh, rung, đi lại nước vừa rồi | Chưa làm (P1) |
| F13 | Màn Cài đặt chung kiểu menu game, chia nhóm ở thanh bên (Giao diện, Âm thanh, Trong ván, Ngôn ngữ), thêm mục mới không phải đổi bố cục | Đã có |
| F15 | Chơi tiếp nhiều ván thì có bảng điểm; cất hộp thì xem biên bản lượt chơi gộp mọi ván | Đã có |
| F14 | Đo lượt dùng bằng Firebase Analytics; thiếu cấu hình hoặc mất mạng thì app vẫn chạy như thường | Đã có, chờ phát hành |

## 7. Game

| Game | Người chơi | Ưu tiên | Trạng thái |
|---|---|---|---|
| Cờ cá ngựa | 2–4 | P0 | Đã có, chờ chơi thử |
| Cờ cá ngựa chế độ nhanh (2 ngựa) | 2–4 | P1 | Đã có, bật trong cài đặt |
| Cờ tỉ phú: mua đất, địa danh Việt Nam, máy làm ngân hàng | 2–4 | P2 | Đã có, chờ chơi thử |
| Cờ vua, cờ tướng | 2 | P2 | Đã có |
| Cờ caro (nối 5 quân, bàn 15×15), bắn thuyền (giấu đội thuyền, đoán ô bắn) | 2 | P2 | Đã có, chờ chơi thử |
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

### 7.1 Ma sói

Tablet làm **quản trò**, không ai phải ngồi ngoài.

| Giai đoạn | Máy làm gì |
|---|---|
| Chia vai | Chuyền tay một vòng, mỗi người giữ để xem vai |
| Đêm | Đặt giữa bàn, đọc lời dẫn, vai được gọi chạm chọn |
| Ngày | Vòng ghế cho biết ai còn sống, đếm giờ tranh luận |
| Bỏ phiếu | Cả nhóm chỉ tay, một người chạm vào ghế bị loại |

Cần làm rõ trước khi code: danh sách vai, điều kiện thắng, cách sắp chỗ ngồi, và cách che tiếng chạm ban đêm (tiếng động giả, gọi cả vai đã chết với thời gian chờ ngẫu nhiên). Nhân vật phải tự vẽ.

## 8. Yêu cầu phi chức năng

| Mã | Yêu cầu |
|---|---|
| N1 | Dùng tốt trên tablet màn ngang và điện thoại, cả iOS lẫn Android |
| N2 | Giao diện tiếng Việt |
| N3 | Không thêm bước xác nhận cho thao tác thường; chỉ hỏi khi mất ván |
| N4 | Không hỏi tên thật, không có tài khoản, không gửi nội dung ván chơi cho Analytics. Chỉ đo lượt dùng bằng Firebase Analytics (đặt cookie, gửi thông tin thiết bị về Google) ở bản phát hành; chưa có hỏi đồng ý và chưa có nút tắt |
| N5 | Luật game là hàm thuần, tách khỏi giao diện và có test |
| N6 | Host được trên dịch vụ web tĩnh bất kỳ |

N1 chưa được thử trên máy thật.

## 9. Ràng buộc kỹ thuật

- Next.js xuất tĩnh, React, TypeScript, boardgame.io
- localStorage để lưu ván, service worker để chơi offline
- Firebase Analytics, cấu hình qua biến môi trường `NEXT_PUBLIC_FIREBASE_*` (xem `.env.example`)
- boardgame.io chưa có bản mới từ cuối 2022
- Kiến trúc và quy trình thêm game: xem `CLAUDE.md`
- Luật đang dùng của từng game: xem trong game và `README.md`

## 10. Mốc dự án

| Mốc | Kết quả | Điều kiện qua mốc |
|---|---|---|
| M1. Nền tảng và bộ game đầu | 7 game chạy được | Đã đạt |
| M2. Chơi thử | Bản HTTPS, ghi chép từ 5 nhóm | 4/5 nhóm chơi hết ván, 3/5 muốn chơi lại |
| M3. Giao diện "tiệm board game" | Kệ, mặt sau hộp, tờ hướng dẫn | Người mới tự mở được game, lượt đầu dưới 30 giây |
| M4. Ma sói | Chơi trọn ván với 6–8 người | Ban đêm không lộ vai qua thử nghiệm |

Chưa có thời hạn cam kết. Các ngưỡng là đề xuất.

## 11. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| 7 game nhưng chưa có ghi nhận chơi thử | Làm M2 trước khi thêm game mới |
| Giả lập thao tác thật (kéo, lắc, nặn) gây khó trên màn nhỏ | Kiểm chứng ở M2 trên tablet và điện thoại |
| Hiệu ứng "như thật" làm chậm ván | Hoạt cảnh ngắn, bỏ qua được |
| Ma sói bị lộ vai ban đêm | Thử bằng màn đêm với người thật trước khi code |
| Vướng bản quyền | Chỉ dùng game dân gian hoặc tự thiết kế |
| Thư viện lõi ngừng phát triển | Luật tách riêng nên thay được |

## 12. Câu hỏi mở

- Dự án cho vui hay để kiếm tiền?
- Nhắm nhóm nào trước: bạn bè, gia đình hay đồng nghiệp?
- Ma sói có làm trước giao diện kệ game không?
- Máy chính là tablet thì điện thoại cần được hỗ trợ tới mức nào?
