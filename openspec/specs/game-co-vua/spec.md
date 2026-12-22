# game-co-vua

## Purpose
Cờ vua hai người đủ luật quốc tế cơ bản. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Nước đi
App SHALL chỉ cho đi nước hợp lệ, gồm nhập thành, bắt tốt qua đường và phong cấp hậu, xe, tượng, mã.

#### Scenario: Vua bị chiếu
- **WHEN** chọn nước không gỡ chiếu
- **THEN** không đi được

### Requirement: Kết thúc
Ván SHALL kết thúc khi chiếu hết, hoặc hoà do hết nước, 50 nước, lặp ba lần, không đủ quân chiếu hết.

#### Scenario: Chỉ còn hai vua
- **WHEN** sau nước ăn quân
- **THEN** hoà
