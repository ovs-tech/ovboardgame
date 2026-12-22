# game-dao-hoang

## Purpose
Đảo khai hoang 2–4 người trên 19 ô lục giác. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Chuẩn bị
Số 6 và 8 MUST NOT kề nhau; có 9 cảng; đặt làng và đường theo thứ tự rắn, làng thứ hai cho tài nguyên.

#### Scenario: Làng thứ hai
- **WHEN** đặt xong
- **THEN** nhận tài nguyên các ô kề

### Requirement: Xây và đổ 7
Đường, làng, thành, lá phát triển SHALL tốn đúng tài nguyên, giới hạn 15/5/4; đổ 7 thì ai quá 7 lá bỏ nửa, người đổ dời kẻ cướp và lấy một lá.

#### Scenario: Đổ 7
- **WHEN** có người cầm 9 lá
- **THEN** người đó tự chọn bỏ 4

### Requirement: Đổi và lá phát triển
Đổi ngân hàng 4:1, cảng 3:1 hoặc 2:1; người tới lượt đề nghị đổi cho người khác nhận; mỗi lượt SHALL chỉ dùng một lá phát triển, không dùng lá vừa mua.

#### Scenario: Lá vừa mua
- **WHEN** cùng lượt
- **THEN** chưa dùng được

### Requirement: Thắng
Đường dài nhất (từ 5) và quân mạnh nhất (từ 3) mỗi thứ +2; đạt 10 điểm trong lượt mình thì SHALL thắng.

#### Scenario: Đủ 10 ngoài lượt
- **WHEN** chưa tới lượt
- **THEN** chưa thắng
