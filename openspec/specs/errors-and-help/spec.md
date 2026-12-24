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
Sách xử lý SHALL chọn các bước theo trình duyệt và hệ máy, gồm quyền mạng cục bộ.

#### Scenario: Safari trên iOS
- **WHEN** mở chương kết nối
- **THEN** hướng dẫn cùng Wi-Fi hoặc phát điểm truy cập

### Requirement: Xin quyền mạng cục bộ
Khi vào phòng nhiều máy, nếu trình duyệt còn chưa hỏi quyền mạng cục bộ, app SHALL gọi tới các địa chỉ bộ phát Wi-Fi quen thuộc để trình duyệt hiện hộp xin quyền. Hộp lỗi kết nối và chương quyền của sách xử lý SHALL có nút xin lại khi quyền còn chưa được hỏi.

#### Scenario: Chrome chưa hỏi quyền
- **WHEN** người chơi vào phòng và bộ phát Wi-Fi trả lời
- **THEN** Chrome hiện hộp xin quyền mạng cục bộ

#### Scenario: Đã từ chối
- **WHEN** quyền đã bị từ chối
- **THEN** app không gọi nữa, sách xử lý chỉ cách bật lại trong cài đặt
