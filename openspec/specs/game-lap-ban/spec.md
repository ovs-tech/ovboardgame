# game-lap-ban

## Purpose
Lập bản 2–4 người trên 19 ô núi, giành sáu sao. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Chọn cột việc
Mỗi lượt SHALL chọn một trong bốn cột (Đi, Gom, Rèn, Nâng), không lặp cột vừa chọn; làm việc trên rồi có thể trả giá làm việc dưới.

#### Scenario: Cột vừa dùng
- **WHEN** chọn lại
- **THEN** không được

### Requirement: Di chuyển và giao chiến
Trưởng và thợ SHALL đi 2 cộng cấp bước; trưởng vào ô trưởng địch thì giao chiến, hoà thì bên thủ thắng, bên thua về nhà; thợ không vào ô địch.

#### Scenario: Thắng trận
- **WHEN** so sức và lá
- **THEN** được 2 xu

### Requirement: Sao và thắng
Tám loại sao; ai đủ 6 sao SHALL thắng, hoặc sau 24 lượt mỗi người thì nhiều sao nhất, hoà so xu rồi thứ tự.

#### Scenario: Đủ sáu sao
- **WHEN** sau một hành động
- **THEN** ván kết thúc
