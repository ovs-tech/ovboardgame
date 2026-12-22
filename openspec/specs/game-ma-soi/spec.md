# game-ma-soi

## Purpose
Ma sói 5–18 người, máy làm quản trò, 25 vai. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Bộ vai
Bộ vai MUST có ít nhất một sói, sói dưới một nửa, có kẻ trộm thì thừa 2 lá; mặc định số sói là số người chia 4.

#### Scenario: Bộ vai sai
- **WHEN** mở hộp
- **THEN** báo lý do, không cho bắt đầu

### Requirement: Đêm không lộ vai
Thứ tự gọi đêm SHALL dựa trên bộ vai, không dựa trên người còn sống, để không lộ vai nào đã chết.

#### Scenario: Vai đã chết
- **WHEN** tới lượt gọi
- **THEN** vẫn được đọc lời dẫn và chờ

### Requirement: Năng lực
Mỗi vai SHALL làm đúng năng lực (bảo vệ không bảo vệ một người hai đêm liền, cặp đôi chết theo nhau, thợ săn bắn khi chết, trưởng làng có người kế vị, ...) như mô tả lá.

#### Scenario: Hoà phiếu
- **WHEN** còn kẻ thế tội
- **THEN** kẻ thế tội chết

### Requirement: Thắng
App SHALL xét thắng theo cặp đôi, người thổi sáo, sói trắng, dân làng, sói, và thiên thần (bị treo ngày đầu).

#### Scenario: Hết sói
- **WHEN** sau một đêm hoặc phiếu
- **THEN** dân làng thắng nếu không phe riêng nào thắng trước

### Requirement: Trong phòng
Mỗi ghế SHALL chỉ thấy vai và thông tin của mình; chủ phòng đọc dẫn, xác nhận quyết định của làng và được bỏ qua ghế không phản hồi.

#### Scenario: Tiên tri soi
- **WHEN** chọn một ghế
- **THEN** chỉ tiên tri thấy kết quả

### Requirement: Máy đóng vai
Máy SHALL làm việc đêm và bắn khi là thợ săn, không tranh luận; ban ngày màn làng ghi mỗi máy chỉ vào ai để quản trò đếm.

#### Scenario: Bỏ phiếu
- **WHEN** có ghế máy
- **THEN** hiện người máy chỉ
