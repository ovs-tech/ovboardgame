# themes-and-art

## Purpose
Skin, cảnh nền, bìa hộp và hình vẽ tay. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Skin
Skin SHALL chỉ đổi phần xung quanh (nền, kệ, viền), không đổi mặt bài; skin mới nhất được áp một lần cho mọi người, sau đó giữ lựa chọn của họ.

#### Scenario: Tải trang
- **WHEN** đã lưu skin
- **THEN** áp trước khi vẽ để không nháy skin cũ

### Requirement: Cảnh nền theo game
Mỗi game SHALL có cảnh nền riêng đủ tối để chữ sáng đạt tương phản tối thiểu 4.5.

#### Scenario: Game mới thiếu cảnh
- **WHEN** chạy test
- **THEN** thất bại

### Requirement: Hình tự vẽ
Bìa hộp, lá bài và linh vật SHALL là SVG tự vẽ, không dùng ảnh, emoji hay hình của game thương mại.

#### Scenario: Game mới
- **WHEN** thêm vào kệ
- **THEN** có bìa riêng trong `app/covers.tsx`
