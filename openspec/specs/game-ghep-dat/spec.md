# game-ghep-dat

## Purpose
Ghép đất 2–5 người, 24 loại mảnh. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Đặt mảnh
Mảnh SHALL đặt kề mảnh đã có với cạnh khớp; mảnh không đặt được thì bỏ qua.

#### Scenario: Cạnh lệch
- **WHEN** chọn ô
- **THEN** không đặt được

### Requirement: Đặt người
Mỗi người có 7 quân và SHALL chỉ đặt lên thành, đường, tu viện hoặc đồng của mảnh vừa đặt nếu vùng chưa ai chiếm.

#### Scenario: Vùng đã có chủ
- **WHEN** chọn đặt
- **THEN** không được

### Requirement: Tính điểm
Thành xong 2 điểm mỗi mảnh và khiên, đường 1, tu viện 9; cuối ván vùng dở 1 điểm mỗi mảnh, đồng 3 điểm mỗi thành hoàn chỉnh kề; người đông nhất (hoà thì cùng) SHALL được điểm.

#### Scenario: Thành khép kín
- **WHEN** vừa đặt mảnh
- **THEN** tính điểm và trả quân
