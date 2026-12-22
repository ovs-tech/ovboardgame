# multi-device-rooms

## Purpose
Phòng nhiều máy cho nhóm ngồi cạnh nhau, máy chủ phòng giữ ván, nối WebRTC qua broker PeerJS công cộng.

## Requirements

### Requirement: Tạo và vào phòng
Mọi game SHALL chơi được trong phòng; mỗi máy giữ một ghế, ghế của mình ở dưới cùng.

#### Scenario: Mất kết nối internet
- **WHEN** tạo hoặc vào phòng
- **THEN** hiện hộp lỗi và cách khắc phục

#### Scenario: Chủ phòng tải lại trang
- **WHEN** ván nằm trong bộ nhớ máy chủ
- **THEN** ván mới được bắt đầu

### Requirement: Bí mật khi chia bài
Trạng thái lúc `setup` của phòng MUST không chứa bí mật; chủ phòng chia ván thật bằng nước `redeal` với ngẫu nhiên riêng.

#### Scenario: Gói mở phòng
- **WHEN** máy khách nhận trạng thái đầu
- **THEN** không có bài hay hạt giống của ván thật

### Requirement: Quản lý phòng
Chủ phòng SHALL mời, đổi tên và mời người ra khỏi phòng; tên dài tối đa 12 ký tự.

#### Scenario: Mời ra
- **WHEN** chủ phòng mời một ghế ra
- **THEN** máy đó rời phòng

### Requirement: Chặn nước sai chỗ
Máy SHALL tự bỏ nước nó không được phép đi và cắt tham số trống ở cuối trước khi gửi.

#### Scenario: Đồng hồ giao diện chạy ở mọi máy
- **WHEN** máy không có quyền tự gửi nước
- **THEN** nước bị bỏ

### Requirement: Nhật ký gỡ lỗi
Menu trong phòng SHALL có mục xem nhật ký kết nối.

#### Scenario: Mở gỡ lỗi
- **WHEN** đang ở trong phòng
- **THEN** thấy các sự kiện kết nối
