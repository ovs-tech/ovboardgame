# Project Requirements Document: OV Board Game

Tài liệu này ghi ý tưởng và yêu cầu chung. Luật và hành vi chi tiết của từng phần nằm ở `openspec/specs/`, cấu trúc và giao diện nằm ở `docs/design.md`, kiến trúc code ở `CLAUDE.md`.

## 1. Ý tưởng

**Cả tủ board game trong một chiếc máy.** Một người mở máy, rủ cả nhóm, chọn một hộp và chơi, với cảm giác như đang chơi board game thật.

Board game vui nhưng cồng kềnh: phải mang theo, bày ra, giữ đủ quân và thống nhất luật. App thay cả tủ game bằng điện thoại hoặc tablet có sẵn. Đây là giả thuyết cần kiểm chứng bằng chơi thử với người thật.

## 2. Mục tiêu

1. **Rủ là chơi được:** từ lúc mở app đến lượt đầu chỉ mất vài chục giây.
2. **Như chơi thật:** người chơi tự tay làm động tác, máy lo phần sổ sách (tiền, điểm, qua lượt).
3. **Không thấy mình đang dùng web:** kệ, hộp, tờ hướng dẫn thay cho trang, menu và hộp thoại.
4. **Thêm game mới mà không sửa phần dùng chung.**
5. **Dễ lan truyền:** kết quả ván và lời mời gửi được cho người khác.

## 3. Người dùng

- **Người chơi:** nhóm ngồi cạnh nhau, không cần biết công nghệ.
- **Chủ máy:** người rủ, chọn game, số người và luật; làm chủ phòng khi chơi nhiều máy.
- **Chủ dự án:** thiết kế, phát triển và vận hành. Người chơi không tự tạo game.

## 4. Phạm vi

**Trong phạm vi**
- Board game, game bài và game ẩn vai dân gian hoặc tự thiết kế
- Chơi chung một máy và phòng nhiều máy cho nhóm ngồi cạnh nhau
- Máy chơi thay người thiếu

**Ngoài phạm vi**
- Chơi từ xa qua internet, ghép phòng với người lạ
- Tài khoản, đăng nhập, backend
- Đặt cược bằng tiền thật
- Công cụ cho người dùng tự tạo game
- Tên và hình ảnh của board game thương mại

## 5. Yêu cầu về kết nối

| Kiểu | Mô tả | Mạng |
|---|---|---|
| Một máy, nhiều người | Cả nhóm quanh một máy, mỗi người một phía hoặc chuyền tay | Không cần sau lần tải đầu |
| Một máy, chơi với máy | Một người thật, các ghế còn lại do máy đi | Không cần |
| Phòng nhiều máy | Mỗi người một máy. Máy chủ phòng giữ ván, máy khác nối trực tiếp (WebRTC) | Cần internet để bắt tay |

- Mọi game **phải** chơi được trên một máy và trong phòng nhiều máy.
- Máy chơi thay dùng được ở cả hai nơi.
- Vào phòng bằng link hoặc mã QR, không cần tài khoản hay cài thêm gì.
- Trong phòng, mỗi máy chỉ nhận phần thông tin ghế mình được biết.
- Mất kết nối phải báo bằng lời dễ hiểu và chỉ cách khắc phục.

## 6. Yêu cầu về điều khiển

- **Tự tay thao tác:** lắc đổ xúc xắc, kéo quân, nặn bài, lật lá, rút thanh. Chạm thay cho kéo khi kéo khó.
- **Mỗi người một chỗ:** nút và chữ của ai xoay về phía người đó; không có nút hành động dùng chung.
- **Chỉ làm được việc hợp lệ:** máy chỉ nhận nước đúng luật, tự qua lượt khi không còn nước.
- **Giữ kín:** bài và vai úp cho tới khi chủ nó chủ động xem.
- **Theo cách ngồi:** app chọn kiểu điều khiển theo số người và loại game.

| Kiểu | Khi nào |
|---|---|
| Một mình | Một người thật chơi với máy |
| Giữa bàn hoặc hai bên | Nhiều người quanh một máy, không có bài kín phải chuyền |
| Chuyền tay | Có màn kín cho từng người |
| Quản trò | Máy dẫn chuyện cho cả nhóm |
| Phòng | Mỗi người một máy |

- Lúc vào bàn có hoạt hoạ chỉ cách điều khiển, tắt được.

## 7. Yêu cầu nền tảng

- Một kệ để chọn, tìm, lọc và gợi ý game; mở lại ván đang dở.
- Mỗi game có hướng dẫn mở được cả khi đang chơi; luật nhà khoá khi ván bắt đầu.
- Luôn biết đang tới lượt ai, luôn có lối cất hộp.
- Ván được lưu trong máy, tải lại trang vẫn chơi tiếp.
- Ván nào cũng có biên bản; chơi nhiều ván thì có bảng điểm.
- Cài như app (PWA), chơi offline, tự nhận bản mới.
- Cài đặt chung cho giao diện, âm thanh, cách chơi, ngôn ngữ và cập nhật.

## 8. Yêu cầu phi chức năng

- Dùng tốt trên điện thoại (dọc, ngang) và tablet, cả iOS lẫn Android.
- Tiếng Việt là ngôn ngữ gốc, có bản tiếng Anh, Trung, Nhật.
- Không thêm bước xác nhận cho thao tác thường; chỉ hỏi khi sắp mất ván.
- Riêng tư: không tài khoản, không gửi nội dung ván cho bên thứ ba; đo lượt dùng là tuỳ chọn khi build và app chạy bình thường khi thiếu nó.
- Luật game là hàm thuần, tách khỏi giao diện và có test.
- Host được trên dịch vụ web tĩnh bất kỳ.

## 9. Ràng buộc

- Web tĩnh (Next.js xuất tĩnh), React, TypeScript, boardgame.io; lưu trong `localStorage`, service worker để chơi offline.
- Offline và cài app cần HTTPS.
- boardgame.io đã lâu không có bản mới; luật tách riêng để thay được.

## 10. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Nhiều game nhưng ít được chơi thử | Chơi thử với người thật trước khi thêm game |
| Thao tác giả lập khó trên màn nhỏ | Kiểm trên điện thoại và tablet thật |
| Hiệu ứng làm chậm ván | Hoạt cảnh ngắn, bỏ qua được, tôn trọng giảm chuyển động |
| Lộ thông tin kín khi ngồi cạnh nhau | Úp mặc định, che tiếng và dấu hiệu |
| Vướng bản quyền | Chỉ dùng game dân gian hoặc tự thiết kế, hình tự vẽ |

## 11. Câu hỏi mở

- Dự án cho vui hay để kiếm tiền?
- Nhắm nhóm nào trước: bạn bè, gia đình hay đồng nghiệp?
