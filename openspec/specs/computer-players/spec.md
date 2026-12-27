# computer-players

## Purpose
Máy chơi thay người còn thiếu, trên một máy lẫn trong phòng.

## Requirements

### Requirement: Ghế máy
Ghế máy SHALL là các ghế cuối, luôn có ít nhất một người thật, và được lưu cùng ván.

#### Scenario: Chơi một mình
- **WHEN** chọn một người thật
- **THEN** các ghế còn lại do máy đi

### Requirement: Một bộ não cho mỗi game
Máy SHALL chỉ đi nước hợp lệ, chỉ dùng phần bàn ghế của nó được thấy, và cùng một hàm `brain` dùng cho chơi một máy, phòng và test.

#### Scenario: Chờ hoạt cảnh
- **WHEN** đang có hoạt cảnh
- **THEN** máy chờ xong (tối đa 3 giây) mới nghĩ

### Requirement: Nước kín
Nước kín (đêm ma sói) SHALL được làm sau khoảng chờ ngẫu nhiên và không hiện "đang nghĩ".

#### Scenario: Vai máy ban đêm
- **WHEN** tới lượt vai do máy giữ
- **THEN** không lộ việc ghế đó đang hành động

### Requirement: Máy chơi trong phòng
Máy chủ phòng SHALL đi thay các ghế máy và chỉ thấy phần của ghế mình cùng ghế máy, không thấy bài người khác; tên máy tự đặt, chủ phòng đổi được. Máy SHALL NOT đi trước khi ván trong phòng bắt đầu (đủ người và mọi máy đã đóng bảng điều khiển).

#### Scenario: Phòng chưa đủ người
- **WHEN** lượt đầu thuộc về ghế máy mà còn khách chưa vào
- **THEN** máy đợi tới khi ván bắt đầu mới đi

#### Scenario: Máy khách nhìn ghế máy
- **WHEN** ghế do máy giữ
- **THEN** tên có ghi "(máy)"
