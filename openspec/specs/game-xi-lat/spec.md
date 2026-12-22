# game-xi-lat

## Purpose
Xì lát (xì dách) 2–4 người với một nhà cái luân phiên. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Điểm và tay đặc biệt
Tay SHALL xếp xì bàng, xì dách, ngũ linh, điểm thường, quắc; A tính 1, 10 hoặc 11 với hai lá, 1 hoặc 10 hoặc 11 với ba lá, từ bốn lá tính 1.

#### Scenario: Cái có xì bàng hoặc xì dách
- **WHEN** vừa chia xong
- **THEN** ván kết thúc ngay

### Requirement: Rút và dằn
Nhà con SHALL đủ 16 mới được dằn, cái đủ 15; cái đi cuối.

#### Scenario: Chưa đủ điểm
- **WHEN** bấm dằn
- **THEN** không được

### Requirement: Ăn thua
Mỗi nhà con SHALL thắng hoặc thua cái 1 điểm; ván sau đổi cái.

#### Scenario: Ván mới
- **WHEN** đã tính điểm
- **THEN** người kế làm cái
