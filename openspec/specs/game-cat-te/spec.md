# game-cat-te

## Purpose
Cát tê 2–6 người, 6 lá, sáu lượt bài. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Đánh bài
Mỗi lượt người chơi SHALL đánh ngửa lá cùng chất lớn hơn lá cao nhất, hoặc úp bỏ (người mở lượt phải đánh ngửa).

#### Scenario: Lá úp
- **WHEN** đã bỏ
- **THEN** không ai được xem

### Requirement: Tồn và thắng
Ai không thắng lượt nào trong 4 lượt đầu SHALL bị loại; người thắng lượt 6 thắng ván.

#### Scenario: Chỉ còn một người
- **WHEN** sau lượt 4
- **THEN** thắng ngay

### Requirement: Điểm
Người thua SHALL mất 1 điểm, người bị loại mất 2, người thắng ăn cả.

#### Scenario: Ván mới
- **WHEN** đã tính điểm
- **THEN** điểm giữ nguyên
