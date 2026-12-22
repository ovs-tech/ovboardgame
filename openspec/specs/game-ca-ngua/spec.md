# game-ca-ngua

## Purpose
Cờ cá ngựa cho 2–4 người: đổ xí ngầu, ra quân, đua một vòng 56 ô, đá ngựa và lên thang về đích.

## Requirements

### Requirement: Bàn và thắng
Hai người SHALL ngồi màu đối diện; thắng khi 4 ngựa đứng bậc 3–6, hoặc ở chế độ nhanh khi 2 ngựa đứng bậc 5–6.

#### Scenario: Chế độ nhanh
- **WHEN** ngựa thứ hai lên bậc 5 hoặc 6
- **THEN** người đó thắng

### Requirement: Ra quân và thêm lượt
Ngựa SHALL chỉ ra quân khi đổ được mức thưởng (một viên: 6, hoặc 1 nếu không chọn "chỉ 6"; hai viên: đôi, hoặc 1+6), và mức thưởng được đổ thêm.

#### Scenario: Ô xuất quân bị chắn
- **WHEN** ngựa nhà đang đứng, hoặc ngựa địch đứng khi tắt đá ở ô xuất quân
- **THEN** không ra quân được

#### Scenario: Không có nước
- **WHEN** đổ mức thưởng mà không đi được
- **THEN** vẫn được đổ tiếp

### Requirement: Di chuyển và đá
Ngựa MUST NOT nhảy qua ngựa khác trừ khi bật luật nhảy; vào đúng ô địch thì đá về chuồng, ô có ngựa nhà thì không đi được.

#### Scenario: Đổ quá cửa chuồng
- **WHEN** một viên thì không đi được
- **THEN** hai viên thì dừng ở cửa chuồng

### Requirement: Lên thang
Trên thang, số đổ SHALL lớn hơn bậc đang đứng, không quá 6 và không vượt ngựa nhà phía trên.

#### Scenario: Đổ 3 khi đứng bậc 4
- **WHEN** chọn ngựa đó
- **THEN** không đi được

### Requirement: Thao tác và hoàn tác
Người chơi SHALL tự kéo hoặc chạm ngựa rồi ô đích, trừ khi bật tự đi lúc chỉ có một nước; chơi một mình với máy được đi lại nước vừa rồi.

#### Scenario: Không có nước đi
- **WHEN** sau khi đổ
- **THEN** app tự qua lượt và đếm lượt chờ

### Requirement: Biên bản riêng
Cờ cá ngựa SHALL có biên bản riêng ghi số lần đá, bị đá, lượt chờ, ngựa lên thang đầu tiên.

#### Scenario: Xong ván
- **WHEN** có người thắng
- **THEN** hiện biên bản và cập nhật kỷ lục
