# game-giu-ai

## Purpose
Giữ ải hai người: tranh bảy cửa ải bằng 54 lá. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Đặt lá
Mỗi người SHALL giữ 6 lá trên tay, mỗi ải mỗi bên tối đa 3 lá.

#### Scenario: Bên đã đủ 3 lá
- **WHEN** đặt thêm
- **THEN** không được

### Requirement: So ải
Bộ SHALL xếp sảnh cùng loại, ba lá giống, cùng loại, sảnh, tổng; bằng nhau thì bên đủ trước thắng.

#### Scenario: Thắng ván
- **WHEN** được 4 ải hoặc 3 ải liền nhau
- **THEN** kết thúc
