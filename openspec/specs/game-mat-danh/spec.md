# game-mat-danh

## Purpose
Mật danh 4–8 người chia hai đội, 25 từ theo ngôn ngữ đang dùng.

## Requirements

### Requirement: Sơ đồ và gợi ý
Đội đi trước SHALL có 9 từ, đội kia 8, 7 trung lập, 1 sát thủ; đội trưởng gợi ý một từ không nằm trên bàn kèm số 1–9.

#### Scenario: Trong phòng
- **WHEN** máy bàn chung
- **THEN** không nhận được sơ đồ màu

### Requirement: Đoán
Đội SHALL đoán tối đa số gợi ý cộng 1, được dừng sau ít nhất một lần; trật màu thì hết lượt, trúng sát thủ thì thua.

#### Scenario: Lật sát thủ
- **WHEN** đội đang đoán
- **THEN** đội kia thắng

### Requirement: Máy đội Xanh
Trong phòng máy SHALL đóng cả đội Xanh; người đoán máy chỉ dùng gợi ý, không nhìn sơ đồ.

#### Scenario: Chơi với máy
- **WHEN** mở phòng
- **THEN** một máy cho bàn, một cho đội trưởng Đỏ
