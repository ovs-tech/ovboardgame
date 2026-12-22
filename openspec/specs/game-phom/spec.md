# game-phom

## Purpose
Phỏm (tá lả) 2–4 người, A thấp nhất. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Bốc, ăn, đánh
Người đầu có 10 lá, người khác 9; mỗi lượt SHALL bốc hoặc ăn lá vừa đánh (chỉ khi mọi lá đã ăn đều nằm trong phỏm) rồi đánh một lá.

#### Scenario: Đánh lá làm vỡ phỏm đã ăn
- **WHEN** chọn lá đó
- **THEN** không được

### Requirement: Ù và hạ bài
Còn tối đa một lá rác thì SHALL ù và mỗi người kia mất 2; sau 4 lá đánh của mỗi người thì so điểm rác, thấp nhất thắng.

#### Scenario: Móm
- **WHEN** không có phỏm nào
- **THEN** xếp cuối và mất 2

### Requirement: Ván sau
Người thắng SHALL đi đầu ván sau, điểm giữ nguyên.

#### Scenario: Hoà điểm rác
- **WHEN** so thứ tự
- **THEN** người đứng trước theo vòng từ người đầu thắng
