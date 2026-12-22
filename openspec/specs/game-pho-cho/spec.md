# game-pho-cho

## Purpose
Phố chợ 2–4 người buôn bán trong 10 ngày. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Mua bán
Mỗi lượt SHALL có 3 việc, vốn 15 xu, sức chứa 6; mua làm giá tăng, bán theo giá trừ 1 và làm giá giảm, giá trong 1–9.

#### Scenario: Đầy kho
- **WHEN** mua thêm
- **THEN** không được

### Requirement: Đơn và giá ngày
Có 3 đơn 2–4 món trả theo cỡ; mỗi ngày SHALL có hàng tăng và giảm giá.

#### Scenario: Đủ hàng cho đơn
- **WHEN** giao đơn
- **THEN** nhận tiền

### Requirement: Kết thúc
Sau 10 ngày hàng tồn bán nửa giá, nhiều xu nhất SHALL thắng.

#### Scenario: Hết ngày 10
- **WHEN** còn hàng
- **THEN** quy ra tiền
