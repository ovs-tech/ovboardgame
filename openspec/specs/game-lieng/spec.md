# game-lieng

## Purpose
Liêng 2–6 người, ba lá kín, tố bằng điểm ảo. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Tố
Mỗi người SHALL đặt 1 điểm, rồi theo, tố 1, 2 hoặc 5 (tối đa 3 lần tố mỗi vòng) hoặc úp; một vòng tố duy nhất.

#### Scenario: Mọi người còn lại đã theo đủ
- **WHEN** hết vòng
- **THEN** so bài

### Requirement: So bài
Tay SHALL xếp như bài cào rồi tới lá cao và chất; người thắng ăn hũ, lẻ cho người thắng đầu; điểm cộng dồn.

#### Scenario: Chỉ còn một người
- **WHEN** những người khác úp
- **THEN** thắng mà không phải lật bài

### Requirement: Giữ kín
Bài MUST chỉ chủ bài thấy cho tới khi so.

#### Scenario: Trong phòng
- **WHEN** đang tố
- **THEN** máy khác thấy bài úp
