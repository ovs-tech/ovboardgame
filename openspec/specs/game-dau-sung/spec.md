# game-dau-sung

## Purpose
Đấu súng miền biên 4–7 người, ẩn vai cảnh sát trưởng, phó, cướp, phản.

## Requirements

### Requirement: Vai và anh hùng
Cảnh sát trưởng SHALL lộ vai, thêm 1 máu và đi đầu; vai khác kín tới khi chết hoặc hết ván; mỗi người một anh hùng có kỹ năng.

#### Scenario: Người chết
- **WHEN** bị loại
- **THEN** vai được lật

### Requirement: Bắn và khoảng cách
Mỗi lượt SHALL bắn tối đa một phát (trừ súng liên thanh hoặc anh hùng cho phép), tầm tính theo vòng ghế cộng trừ ngựa, kính và anh hùng; cuối lượt bỏ bài còn bằng số máu.

#### Scenario: Ngoài tầm
- **WHEN** chọn mục tiêu quá xa
- **THEN** không bắn được

### Requirement: Lá đặc biệt
Lá đặc biệt SHALL có tác dụng: thùng rượu che đạn 1/4, thuốc nổ nổ 1/6 mất 3 máu, tù thoát 1/4, bia tự cứu khi còn hơn hai người.

#### Scenario: Còn hai người
- **WHEN** dùng bia
- **THEN** không có tác dụng

### Requirement: Thắng
Cảnh sát trưởng chết thì cướp thắng (hoặc phản nếu là người sống duy nhất); hết cướp và phản thì phe cảnh sát SHALL thắng.

#### Scenario: Trưởng bắn phó
- **WHEN** phó chết
- **THEN** trưởng bỏ hết bài
