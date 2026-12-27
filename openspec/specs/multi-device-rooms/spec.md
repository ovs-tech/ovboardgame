# multi-device-rooms

## Purpose
Phòng nhiều máy cho nhóm ngồi cạnh nhau, máy chủ phòng giữ ván, nối WebRTC qua máy chủ bắt tay PeerJS của dự án.

## Requirements

### Requirement: Tạo và vào phòng
Mọi game SHALL chơi được trong phòng; mỗi máy giữ một ghế, ghế của mình ở dưới cùng.

#### Scenario: Mất kết nối internet
- **WHEN** tạo hoặc vào phòng
- **THEN** hiện hộp lỗi và cách khắc phục

#### Scenario: Chủ phòng tải lại trang
- **WHEN** ván nằm trong bộ nhớ máy chủ
- **THEN** ván mới được bắt đầu

### Requirement: Máy chủ bắt tay
Phòng SHALL dùng máy chủ PeerJS `https://ov-peerjs-server.onrender.com`, đổi được bằng tham số Remote Config `peer_server` (chỉ nhận https); trống hoặc sai thì dùng mặc định. Trước khi nối, máy SHALL đợi Remote Config tối đa 3 giây.

#### Scenario: Đổi máy chủ từ xa
- **WHEN** `peer_server` là một địa chỉ https
- **THEN** máy chủ phòng và máy khách nối qua địa chỉ đó

#### Scenario: Chưa tải được cấu hình
- **WHEN** quá 3 giây Remote Config chưa trả lời
- **THEN** dùng địa chỉ đã nhớ, chưa có thì dùng mặc định

### Requirement: Máy chủ STUN/TURN
Phòng SHALL chỉ dùng STUN của Google (`stun:stun.l.google.com:19302`) và Cloudflare (`stun:stun.cloudflare.com:3478`), không dùng máy chủ ICE mặc định của thư viện PeerJS. Tham số Remote Config `ice_servers` (mảng JSON dạng `RTCIceServer`, TURN phải có `username` và `credential`) SHALL thay được cả danh sách; trống hoặc có mục sai thì dùng mặc định.

#### Scenario: Thêm TURN từ xa
- **WHEN** `ice_servers` là danh sách hợp lệ
- **THEN** máy vào phòng dùng đúng danh sách đó

#### Scenario: Giá trị sai
- **WHEN** `ice_servers` có một mục sai
- **THEN** bỏ cả danh sách và dùng hai STUN mặc định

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
