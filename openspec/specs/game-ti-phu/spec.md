# game-ti-phu

## Purpose
Cờ mua đất 2–4 người trên 28 ô địa danh Việt Nam, máy làm ngân hàng.

## Requirements

### Requirement: Tiền và mua đất
Mỗi người SHALL bắt đầu với 1000, nhận 150 khi qua Xuất phát, và được mua ô trống vừa dừng.

#### Scenario: Đổ và đi
- **WHEN** dừng ở ô chưa ai mua
- **THEN** chọn mua hoặc bỏ

### Requirement: Tiền thuê và nhà
Tiền thuê SHALL bằng giá/5 nhân 1, 3, 6, 10 theo số nhà (tối đa 3, mỗi nhà nửa giá đất); trọn nhóm chưa xây thì gấp đôi; cảng 25 gấp đôi theo số cảng.

#### Scenario: Dừng ở đất người khác
- **WHEN** chủ đất còn chơi
- **THEN** trả tiền thuê

### Requirement: Ô đặc biệt
Ô thuế SHALL thu 100, ô cơ hội cộng hoặc trừ tiền, ô kẹt xe mất một lượt.

#### Scenario: Vào ô kẹt
- **WHEN** tới lượt sau
- **THEN** bị bỏ qua một lượt

### Requirement: Phá sản và kết thúc
Thiếu tiền thì SHALL tự bán đất rẻ nhất nửa giá, hết đất mà vẫn âm thì phá sản; còn một người hoặc hết 20 vòng thì kết thúc, giàu nhất thắng.

#### Scenario: Hết 20 vòng
- **WHEN** còn nhiều người
- **THEN** tổng tài sản cao nhất thắng
