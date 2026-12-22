# game-co-tuong

## Purpose
Cờ tướng hai người. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Luật quân
App SHALL áp dụng cung tướng, mắt tượng và không qua sông, chân mã, ngòi pháo, tốt đi ngang sau khi qua sông, hai tướng không được đối mặt.

#### Scenario: Lộ tướng
- **WHEN** nước làm hai tướng nhìn nhau
- **THEN** không đi được

### Requirement: Kết thúc
Bên hết nước đi hợp lệ SHALL thua; hoà khi 120 nước không ăn quân hoặc thế cờ lặp ba lần (không xét chiếu dai).

#### Scenario: Bí cờ
- **WHEN** không còn nước dù không bị chiếu
- **THEN** bên đó thua
