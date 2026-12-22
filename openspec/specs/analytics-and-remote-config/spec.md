# analytics-and-remote-config

## Purpose
Đo lượt dùng và chỉnh liên kết từ xa bằng Firebase, không bắt buộc.

## Requirements

### Requirement: Chỉ đo ở bản phát hành
Analytics SHALL chỉ chạy ở bản production khi có đủ cấu hình; địa chỉ gửi đi MUST bỏ query và hash; không gửi nội dung ván.

#### Scenario: Thiếu cấu hình hoặc offline
- **WHEN** mở app
- **THEN** app chạy bình thường

### Requirement: Liên kết cộng đồng
Link Discord, itch, Ko-fi SHALL đổi được qua Remote Config, chỉ nhận `https:`, bản tải về được nhớ để dùng offline.

#### Scenario: Giá trị rỗng hoặc sai
- **WHEN** tham số không hợp lệ
- **THEN** dùng link mặc định
