# match-reports

## Purpose
Biên bản cuối ván và thẻ kết quả. Spec ghi hành vi người dùng thấy được.

## Requirements

### Requirement: Ván nào cũng có biên bản
Khi ván xong app SHALL hiện biên bản gồm người hoặc phe thắng, một dòng cho mỗi ghế và nút chơi lại.

#### Scenario: Ván hoà
- **WHEN** không ai thắng
- **THEN** không ghi ai thua

### Requirement: Thẻ kết quả
Thẻ SHALL có linh vật và một câu nêu tên người thắng hoặc thua; người chơi đổi kiểu, linh vật, câu, gửi ảnh, chữ và QR từ hộp riêng.

#### Scenario: Gửi thẻ
- **WHEN** chọn chia sẻ
- **THEN** ảnh đúng như thẻ trên màn hình
