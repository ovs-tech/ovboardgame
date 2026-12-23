# settings

## Purpose
Màn cài đặt chung mở từ kệ, chia nhóm ở thanh bên. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Các nhóm cài đặt
Cài đặt SHALL gồm giao diện (skin, hoạt cảnh, luôn diễn hiệu ứng khi chơi), âm thanh, trong ván (tên, hướng dẫn điều khiển), ngôn ngữ và cập nhật, áp dụng ngay và lưu trong máy.

#### Scenario: Đổi skin
- **WHEN** chọn một skin
- **THEN** giao diện quanh bàn đổi ngay

### Requirement: Kiểm tra cập nhật
Mục cập nhật SHALL hiện phiên bản, kiểm tra bản mới và cho ép cập nhật.

#### Scenario: Tải bản mới hỏng
- **WHEN** cập nhật thất bại
- **THEN** bản đang dùng còn nguyên và chơi offline được

### Requirement: Luôn diễn hiệu ứng
Khi bật, app SHALL diễn hoạt cảnh lúc chơi dù máy bật giảm chuyển động; mặc định tắt.

#### Scenario: Máy tắt hiệu ứng
- **WHEN** bật luôn diễn hiệu ứng trên máy đang giảm chuyển động
- **THEN** xúc xắc, rải quân và pháo giấy vẫn diễn
