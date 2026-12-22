# game-tranh-mong

## Purpose
Tranh mộng 3–6 người, 90 thẻ tranh, mỗi người cầm 6. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Kể và bỏ tranh
Người kể SHALL chọn tranh và đưa câu gợi ý; người khác bỏ 1 tranh (2 khi có 3 người), rồi bỏ phiếu cho tranh không phải của mình.

#### Scenario: Bỏ phiếu
- **WHEN** chọn tranh của mình
- **THEN** không được

### Requirement: Tính điểm
App SHALL tính điểm: mọi người đoán đúng hoặc đều sai thì người khác +2; ngược lại người kể và người đoán đúng +3; mỗi phiếu lừa được +1 (tối đa 3); đủ 30 điểm thì kết thúc.

#### Scenario: Cả bàn đoán đúng
- **WHEN** lật kết quả
- **THEN** người kể không được điểm
