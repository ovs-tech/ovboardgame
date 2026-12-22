# game-sac-mau

## Purpose
Bài sắc màu 2–6 người, bộ 108 lá, mỗi người 7 lá. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Đánh bài
Lá đánh SHALL cùng màu hoặc cùng giá trị; đổi màu +4 chỉ khi không có lá màu hiện tại; rút một lá thì được đánh ngay hoặc giữ.

#### Scenario: Đảo chiều khi hai người
- **WHEN** đánh lá đảo
- **THEN** tác dụng như mất lượt

### Requirement: Hô và bắt
Còn tối đa 2 lá SHALL được hô; còn 1 lá mà quên hô thì ai cũng bắt được, bị rút 2.

#### Scenario: Bắt kịp
- **WHEN** người đó chưa hô
- **THEN** rút 2 lá

### Requirement: Thắng và giữ kín
Hết bài đầu tiên SHALL thắng; bài trên tay MUST chỉ chủ thấy.

#### Scenario: Hết chồng bốc
- **WHEN** cần rút
- **THEN** trộn lại chồng bỏ
