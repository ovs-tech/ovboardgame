# game-o-an-quan

## Purpose
Ô ăn quan hai người. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Rải quân
Người chơi SHALL chọn một ô dân bên mình và hướng, rải liên tiếp cho tới khi gặp ô quan có quân hoặc hết đà.

#### Scenario: Sau ô trống là ô có quân
- **WHEN** dừng rải
- **THEN** ăn ô đó, ăn dây tiếp nếu lại cách một ô trống

### Requirement: Quan non
Quan có dưới 5 dân MUST NOT bị ăn.

#### Scenario: Tới lượt ăn quan non
- **WHEN** quan chưa đủ dân
- **THEN** không ăn

### Requirement: Kết thúc và vay
Hết hai quan hoặc quá 200 lượt thì SHALL thu quân mỗi bên; bên mình hết quân thì bỏ 5 điểm rải lại mỗi ô 1.

#### Scenario: Hai quan bị ăn
- **WHEN** sau nước đó
- **THEN** tính điểm người thắng

### Requirement: Diễn rải quân
Bàn SHALL diễn nước đi theo từng nhịp bốc, rải, ăn; chưa diễn xong thì không nhận nước mới và máy chưa đi.

#### Scenario: Đang rải
- **WHEN** chạm một ô khác
- **THEN** không có gì xảy ra
