# game-noi-gian

## Purpose
Nội gián 5–10 người: lập đội đi phi vụ, gián điệp phá ngầm. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Vai
Số gián điệp SHALL là 2,2,3,3,3,4 theo số người; gián điệp biết nhau, phe ta không biết ai.

#### Scenario: Xem vai
- **WHEN** giữ để xem
- **THEN** chỉ thấy phần ghế mình

### Requirement: Bỏ phiếu đội
Đội trưởng SHALL chọn đủ người, cả bàn bỏ phiếu đồng thời công khai, quá bán mới thông qua; bác 5 lần liên tiếp thì gián điệp thắng.

#### Scenario: Hoà phiếu
- **WHEN** số thuận bằng số chống
- **THEN** đội bị bác

### Requirement: Phi vụ
Thành viên SHALL nộp kín thành công hoặc phá (phe ta không được phá); từ 7 người phi vụ thứ tư cần hai lá phá; phe nào đủ 3 phi vụ trước thì thắng.

#### Scenario: Kết quả phi vụ
- **WHEN** đã nộp đủ
- **THEN** chỉ công bố số lá phá, không công bố của ai
