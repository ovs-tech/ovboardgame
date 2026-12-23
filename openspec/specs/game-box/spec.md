# game-box

## Purpose
Mặt sau hộp, hiệu ứng lấy hộp và tờ hướng dẫn, là đường vào mọi game.

## Requirements

### Requirement: Mặt sau hộp
Mặt sau hộp SHALL hiện giới thiệu, thời lượng, chọn số người, số máy chơi thay, kiểu điều khiển và nút mở hộp; game hỗ trợ phòng có thêm nút chơi nhiều máy.

#### Scenario: Chơi một mình
- **WHEN** chọn một người
- **THEN** chọn số máy (nếu game nhiều hơn hai người)

#### Scenario: Số người từ kệ
- **WHEN** đã chọn số người ngoài kệ và game hợp số đó
- **THEN** mặt sau hộp chọn sẵn

### Requirement: Tờ hướng dẫn
Tờ hướng dẫn SHALL là sách lật tự chia trang theo độ dài nội dung, mở được từ mặt sau hộp và trong ván; game có lá bài chức năng có thêm mục công dụng từng lá khớp với luật.

#### Scenario: Xem công dụng lá
- **WHEN** bấm dấu hỏi trên lá bài
- **THEN** hiện mô tả lá đó

### Requirement: Luật nhà
Game có tuỳ chọn luật SHALL cho chỉnh trong tờ hướng dẫn trước ván và MUST khoá luật khi ván đã bắt đầu.

#### Scenario: Đang chơi
- **WHEN** mở hướng dẫn trong ván
- **THEN** không đổi được luật

### Requirement: Hiệu ứng ngắn
Hoạt cảnh lấy hộp và mở hộp SHALL bỏ qua được và được tắt khi máy bật giảm chuyển động, trừ khi cài đặt bật luôn diễn hiệu ứng.

#### Scenario: Giảm chuyển động
- **WHEN** bấm mở hộp
- **THEN** vào bàn ngay
