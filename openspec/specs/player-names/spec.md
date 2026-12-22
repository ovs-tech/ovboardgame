# player-names

## Purpose
Tên người chơi trên một máy và trong phòng. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Hỏi tên lần đầu
Lần đầu mở app SHALL hỏi tên, cho bỏ qua (lưu tên rỗng) và không hỏi lại; tên sửa được trong cài đặt.

#### Scenario: Bỏ qua
- **WHEN** chọn bỏ qua
- **THEN** lần sau không hỏi nữa

### Requirement: Tên theo ghế
Mọi nơi hiện người chơi MUST dùng `who(seat)`; trên một máy mọi ghế kể cả máy đổi tên được từ menu.

#### Scenario: Ghế chưa đặt tên
- **WHEN** không có tên riêng
- **THEN** hiện "Người N" theo ngôn ngữ đang dùng
