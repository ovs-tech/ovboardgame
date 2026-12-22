# session-scoreboard

## Purpose
Bảng điểm cho nhiều ván liên tiếp ở cùng một bàn. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Ghi từng ván
Mỗi ván xong SHALL được ghi đúng một lần vào lượt chơi của bàn (một máy hoặc theo mã phòng), chỉ lưu trong máy.

#### Scenario: Đổi phòng
- **WHEN** mã phòng khác
- **THEN** tính lượt mới

### Requirement: Cộng điểm
Từ ván thứ hai SHALL hiện bảng điểm; game bài giữ điểm qua ván lấy tổng trong state, game khác cộng dồn.

#### Scenario: Game thắng theo phe
- **WHEN** không tính theo ghế được
- **THEN** đếm số ván mỗi phe thắng

### Requirement: Biên bản lượt chơi
Cất hộp sau nhiều ván SHALL hiện biên bản gộp; mở hộp mới thì xoá.

#### Scenario: Cất hộp
- **WHEN** đã chơi từ hai ván
- **THEN** xem người đứng đầu và đứng chót
