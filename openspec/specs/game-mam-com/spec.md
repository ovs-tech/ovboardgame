# game-mam-com

## Purpose
Mâm cơm nhà 2–5 người: chọn món rồi chuyền, ba vòng. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Chọn và chuyền
Mỗi vòng cầm 11 trừ số người lá; SHALL cùng chọn một món rồi chuyền phần còn lại.

#### Scenario: Chọn xong
- **WHEN** cả bàn đã chọn
- **THEN** lật và chuyền bài

### Requirement: Tính mâm
App SHALL tính: mâm đủ cơm, canh, thịt, rau được 10; cơm-thịt 3; món lẻ 1; nước mắm thêm 2 mỗi bộ hay cặp.

#### Scenario: Đủ bốn món
- **WHEN** cuối vòng
- **THEN** 10 điểm

### Requirement: Chè
Cuối ván người nhiều chè nhất SHALL +6, ít nhất -6 (từ 3 người).

#### Scenario: Hai người
- **WHEN** tính chè
- **THEN** không trừ người ít
