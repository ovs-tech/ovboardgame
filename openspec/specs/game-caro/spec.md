# game-caro

## Purpose
Cờ caro hai người trên bàn 15×15. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Thắng
Người có 5 quân liền trở lên theo ngang, dọc, chéo SHALL thắng, không xét chặn hai đầu.

#### Scenario: Sáu quân liền
- **WHEN** đặt quân nối
- **THEN** thắng

### Requirement: Hoà
Bàn đầy mà không ai nối được thì ván SHALL hoà.

#### Scenario: Ô cuối
- **WHEN** không tạo năm quân
- **THEN** hoà
