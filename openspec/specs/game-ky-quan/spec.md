# game-ky-quan

## Purpose
Kỳ quan 3–6 người, ba thời đại, mỗi thời đại 7 lá. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Chọn đồng thời
Mọi người SHALL chọn kín một lá để xây, dựng tầng kỳ quan hoặc bán 3 xu, rồi chuyền bài (thời đại 2 chuyền ngược); lá cuối bỏ.

#### Scenario: Trên một máy
- **WHEN** chuyền tay
- **THEN** người sau không thấy lựa chọn người trước

### Requirement: Tài nguyên và chuỗi
Thiếu tài nguyên thì mua của láng giềng giá 2 (1 nếu có trạm buôn); xây miễn phí theo chuỗi; MUST NOT có hai lá trùng tên.

#### Scenario: Có lá tiền đề
- **WHEN** chọn lá trong chuỗi
- **THEN** không tốn gì

### Requirement: Chiến tranh và điểm
Cuối thời đại app SHALL so quân với từng láng giềng (+1, +3, +5 hoặc -1); điểm gồm quân, xu/3, kỳ quan, lá, khoa học; hoà thì nhiều xu hơn thắng.

#### Scenario: Bộ đủ ba ký hiệu
- **WHEN** tính khoa học
- **THEN** thêm 7 điểm mỗi bộ
