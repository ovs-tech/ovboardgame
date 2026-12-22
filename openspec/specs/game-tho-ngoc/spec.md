# game-tho-ngoc

## Purpose
Thợ ngọc 2–4 người: gom ngọc, mua thẻ, đón quý nhân. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Lấy ngọc
Người chơi SHALL lấy 3 màu khác nhau, hoặc 2 cùng màu khi còn ít nhất 4; giữ tối đa 10 viên.

#### Scenario: Quá 10 viên
- **WHEN** sau khi lấy
- **THEN** phải trả bớt

### Requirement: Mua và giữ chỗ
Thẻ SHALL mua bằng ngọc cộng giảm giá từ thẻ đã có và vàng; giữ tối đa 3 thẻ, mỗi lần giữ được một vàng nếu còn.

#### Scenario: Thẻ người khác giữ
- **WHEN** trong phòng
- **THEN** không thấy mặt

### Requirement: Quý nhân và thắng
Mỗi lượt tối đa một quý nhân (+3); đạt 15 điểm thì SHALL chơi hết vòng, hoà thì ít thẻ hơn thắng.

#### Scenario: Chạm 15
- **WHEN** giữa vòng
- **THEN** người còn lại vẫn đi
