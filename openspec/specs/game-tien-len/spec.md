# game-tien-len

## Purpose
Tiến lên miền Nam 2–4 người, mỗi người 13 lá. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Mở ván và đánh bài
Người giữ lá nhỏ nhất SHALL đánh trước và bộ đầu có lá đó; bộ hợp lệ là rác, đôi, ba, tứ quý, sảnh từ 3 lá (không có 2), đôi thông từ 3 đôi.

#### Scenario: Đè bài
- **WHEN** cùng loại, cùng số lá, lá lớn nhất cao hơn
- **THEN** được đánh

### Requirement: Chặt heo
Heo và hàng SHALL bị chặt theo luật: heo đơn bởi tứ quý hoặc 3 đôi thông trở lên, đôi heo bởi tứ quý hoặc 4 đôi thông, 3 đôi thông bởi tứ quý hoặc 4 đôi thông, tứ quý bởi 4 đôi thông.

#### Scenario: Chặt
- **WHEN** đánh tứ quý lên heo
- **THEN** hợp lệ

### Requirement: Bỏ lượt và xếp hạng
Bỏ lượt SHALL ra khỏi vòng tới khi mở vòng mới; ván xếp hạng theo thứ tự hết bài và kết thúc khi còn một người.

#### Scenario: Cả bàn bỏ
- **WHEN** quay về người đánh cuối
- **THEN** người đó mở vòng mới
