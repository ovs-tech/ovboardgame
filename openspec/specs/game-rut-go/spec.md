# game-rut-go

## Purpose
Rút gỗ 2–4 người, tháp 18 tầng mỗi tầng 3 thanh. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Rút và đặt
Người chơi SHALL chỉ rút thanh dưới tầng đầy cao nhất rồi đặt lên đỉnh.

#### Scenario: Tầng trên cùng
- **WHEN** chọn thanh ở đó
- **THEN** không rút được

### Requirement: Đổ tháp
Tháp SHALL đổ khi một tầng mất thanh giữa và không còn đủ hai thanh bên, hoặc độ lắc vượt giới hạn; người làm đổ thua.

#### Scenario: Đổ
- **WHEN** có người rút thanh làm đổ
- **THEN** mọi người khác thắng
