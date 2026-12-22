# errors-and-help

## Purpose
Lỗi hiện thành hộp thoại dễ hiểu kèm sách hướng dẫn xử lý theo máy.

## Requirements

### Requirement: Hộp lỗi
Mọi lỗi SHALL hiện bằng `ErrorPopup` gồm tiêu đề, câu dễ hiểu, chi tiết thô và nút mở đúng chương sách xử lý; không hiện chữ lỗi chen trong trang.

#### Scenario: Lỗi kết nối phòng
- **WHEN** lỗi lặp lại
- **THEN** hộp bật một lần, sau đó còn nút xem lỗi cho tới khi phòng nối lại

### Requirement: Hướng dẫn theo trình duyệt
Sách xử lý SHALL chọn các bước theo trình duyệt và hệ máy, gồm quyền mạng cục bộ; app chỉ đọc quyền, không chủ động xin.

#### Scenario: Safari trên iOS
- **WHEN** mở chương kết nối
- **THEN** hướng dẫn cùng Wi-Fi hoặc phát điểm truy cập
