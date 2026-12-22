# controls-intro

## Purpose
Hoạt hoạ hướng dẫn điều khiển khi vào bàn. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Kiểu điều khiển
Mỗi game SHALL có một kiểu (một mình, giữa bàn, hai bên, chuyền tay, quản trò, phòng) và danh sách thao tác tay.

#### Scenario: Vào phòng
- **WHEN** chơi mỗi người một máy
- **THEN** bỏ thao tác chỉ cần khi chung máy (giữ hay nhìn lén)

### Requirement: Hiện hướng dẫn
Vào bàn SHALL hiện bảng hoạt hoạ một lần; tắt được toàn bộ trong cài đặt hoặc riêng từng game, và mở lại từ menu.

#### Scenario: Ẩn cho lần sau
- **WHEN** đánh dấu ô này
- **THEN** game đó không tự hiện nữa dù cài đặt chung đang bật

### Requirement: Cả phòng cùng xem
Trong phòng, ván SHALL bắt đầu khi phòng đủ người và mọi máy đã đóng bảng; chủ phòng được cho bắt đầu luôn.

#### Scenario: Còn máy đang xem
- **WHEN** máy này đã xong
- **THEN** bảng vẫn mở cho tới khi đủ
