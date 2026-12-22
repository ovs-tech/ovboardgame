# i18n

## Purpose
Giao diện và chữ trong game có tiếng Việt, Anh, Trung, Nhật.

## Requirements

### Requirement: Chọn ngôn ngữ
App SHALL dùng ngôn ngữ đã lưu hoặc của trình duyệt; lần vẽ đầu là tiếng Việt cho khớp HTML tĩnh; đổi ngôn ngữ thì tải lại trang.

#### Scenario: Đổi ngôn ngữ
- **WHEN** chọn trong cài đặt
- **THEN** toàn bộ khung và chữ trong game đổi theo

### Requirement: Đủ bản dịch
Mọi câu `tr()` và khoá khung MUST có đủ en, zh, ja với cùng biến; bìa hộp và hình vẽ cố ý không dịch.

#### Scenario: Thiếu bản dịch
- **WHEN** thêm câu mới chưa dịch
- **THEN** test thất bại

### Requirement: Không so sánh chữ đã dịch
Mã MUST NOT so sánh hay tra cứu bằng kết quả `tr()`.

#### Scenario: Nhật ký trong phòng
- **WHEN** chuỗi ghi vào nhật ký từ luật
- **THEN** dùng ngôn ngữ của máy chủ phòng
