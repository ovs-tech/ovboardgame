# game-thap-den

## Purpose
Thắp đèn 2–6 người, ăn lượt theo lời hứa trong 7 đêm. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Chia và chất chủ
Đêm n SHALL chia n lá từ bộ 52, lật một chất làm chủ.

#### Scenario: Theo chất
- **WHEN** có lá cùng chất dẫn
- **THEN** phải đánh chất đó

### Requirement: Hứa
Mỗi người hứa số lượt ăn; người cuối MUST NOT làm tổng bằng n.

#### Scenario: Số bị chặn
- **WHEN** người cuối chọn
- **THEN** không được

### Requirement: Điểm
Đúng lời hứa SHALL được 10 cộng 2 mỗi lượt, sai bị trừ 2 mỗi lượt lệch; hết 7 đêm cao nhất thắng.

#### Scenario: Hứa 0 và không ăn
- **WHEN** hết đêm
- **THEN** được 10
