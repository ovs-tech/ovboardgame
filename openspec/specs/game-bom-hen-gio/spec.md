# game-bom-hen-gio

## Purpose
Bài bom hẹn giờ 2–5 người: rút trúng bom mà không có lá gỡ thì bị loại.

## Requirements

### Requirement: Chia bài
Mỗi người SHALL có 7 lá và 1 lá gỡ; chồng bốc có số bom bằng số người trừ 1, thêm lá gỡ (2 lá khi hai người, còn lại 6 trừ số người).

#### Scenario: Đầu ván
- **WHEN** chia xong
- **THEN** không ai cầm bom

### Requirement: Lá chức năng
Lá ép, né, xin, xáo, soi, đôi và bộ ba SHALL có tác dụng đúng mô tả; lá chặn do bất kỳ người còn sống đánh, số lẻ thì huỷ hành động.

#### Scenario: Ép chồng ép
- **WHEN** người bị ép đánh lá ép
- **THEN** người sau nợ thêm 2 lượt rút

### Requirement: Bom
Rút bom có lá gỡ thì SHALL đặt bom lại ở độ sâu tự chọn hoặc ngẫu nhiên; không có thì bị loại; còn một người thì thắng.

#### Scenario: Trúng bom không có gỡ
- **WHEN** rút lá
- **THEN** bị loại
