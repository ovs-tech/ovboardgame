# game-cho-noi

## Purpose
Chợ nổi 2–4 người: chèo ghe, dựng sạp, buôn hàng, hầu thần bằng bộ bài việc.

## Requirements

### Requirement: Lá việc
Mỗi người bắt đầu 7 lá việc; SHALL đánh lá để đi (tối đa 2 bến), dựng sạp, hái hàng, bán, thu bài, mua ở chợ; lá không dùng được thì bỏ.

#### Scenario: Dựng sạp
- **WHEN** đã có sạp ở bến
- **THEN** tốn 1 xu mỗi sạp và 1 hàng địa phương

### Requirement: Thu bài
Lá thu SHALL đưa chồng bỏ về tay và cho 2 xu.

#### Scenario: Đánh lá thu
- **WHEN** có lá đã bỏ
- **THEN** lấy lại hết

### Requirement: Kết thúc
Ván SHALL kết thúc hết vòng sau khi ai đủ 6 sạp hoặc chợ hết, hoặc 14 vòng; điểm là số sạp cộng điểm thần, hoà so của cải.

#### Scenario: Đủ 6 sạp
- **WHEN** giữa vòng
- **THEN** chơi hết vòng
