# game-ban-thuyen

## Purpose
Bắn thuyền hai người trên lưới 10×10. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Bày thuyền
Hai người SHALL bày đội thuyền dài 5, 4, 3, 3, 2 đồng thời (đặt, xoá, xếp ngẫu nhiên, sẵn sàng); ghế 0 bắn trước.

#### Scenario: Chưa đủ thuyền
- **WHEN** bấm sẵn sàng
- **THEN** không được

### Requirement: Bắn
Mỗi lượt SHALL bắn một ô, trúng hay trượt đều hết lượt; chìm hết đội địch thì thắng.

#### Scenario: Trong phòng
- **WHEN** đang bắn
- **THEN** chỉ thấy thuyền địch ở ô đã trúng
