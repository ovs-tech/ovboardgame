# game-song-thanh

## Purpose
Song Thành hai người: tháp lá ba thời đại, kỳ quan, biên giới và học thuật.

## Requirements

### Requirement: Lấy lá
Mỗi thời đại 20 lá ngửa xếp tầng; SHALL chỉ lấy lá không còn bị đè, để xây, bán hoặc dựng kỳ quan.

#### Scenario: Lá bị đè
- **WHEN** chạm vào
- **THEN** không lấy được

### Requirement: Giá
Thiếu tài nguyên SHALL trả 2 cộng số đối thủ làm ra cho mỗi món; bán lá được 2 xu cộng số lá thương mại của mình.

#### Scenario: Đối thủ làm nhiều gỗ
- **WHEN** mua gỗ
- **THEN** giá cao hơn

### Requirement: Kỳ quan
Mỗi người SHALL có 4 kỳ quan, cả bàn tối đa 7; kỳ quan "lượt nữa" giữ lượt.

#### Scenario: Đã dựng 7
- **WHEN** dựng cái thứ tám
- **THEN** không được

### Requirement: Thắng
Biên đạt 9 hoặc đủ 6 ký hiệu học thuật khác nhau thì SHALL thắng ngay; nếu không thì tính điểm sau thời đại 3.

#### Scenario: Biên qua mốc 3 hoặc 6
- **WHEN** đẩy quân
- **THEN** đối thủ mất 2 hoặc 5 xu
