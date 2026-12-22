# invites-and-sharing

## Purpose
Mời vào phòng, gửi luật nhà và chia sẻ bằng link hoặc mã QR.

## Requirements

### Requirement: Mã mời
Link và QR mời SHALL mang mã phòng, ghế và số máy chơi thay, trỏ về đúng web này.

#### Scenario: Quét mã lạ
- **WHEN** mã QR không phải link mời của web này
- **THEN** app bỏ qua

### Requirement: Luật nhà qua link
Cờ cá ngựa SHALL đóng gói luật nhà vào link và mở lại được; mã sai thì bỏ.

#### Scenario: Link hỏng
- **WHEN** tham số luật không hợp lệ
- **THEN** giữ luật đang dùng
