# game-lat-gach

## Purpose
Lát gạch 2–4 người, năm màu mỗi màu 20 viên. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Lấy gạch
Mỗi lượt SHALL lấy hết một màu từ một đĩa (phần còn lại vào giữa) hoặc từ giữa; người lấy giữa đầu tiên nhận thẻ đi trước vào hàng phạt.

#### Scenario: Số đĩa
- **WHEN** 2n+1 đĩa mỗi đĩa 4 viên
- **THEN** chia đầu vòng

### Requirement: Tính điểm
Hàng đầy SHALL đưa một viên lên tường và tính theo ô liền kề; hàng phạt trừ 1,1,2,2,2,3,3; điểm không âm.

#### Scenario: Gạch thừa
- **WHEN** quá chỗ hàng chờ
- **THEN** rơi xuống hàng phạt

### Requirement: Kết thúc
Ván SHALL kết thúc khi có hàng tường đầy; thưởng hàng 2, cột 7, màu 10; hoà thì so số hàng đầy.

#### Scenario: Đầy một hàng
- **WHEN** cuối vòng
- **THEN** tính thưởng và kết thúc
