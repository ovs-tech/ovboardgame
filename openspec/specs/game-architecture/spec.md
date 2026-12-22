# game-architecture

## Purpose
Quy ước chung của mọi game: luật thuần, lớp boardgame.io, quyền đi và giữ kín thông tin, để thêm game mới mà không sửa phần dùng chung.

## Requirements

### Requirement: Luật là hàm thuần
Luật của mỗi game SHALL nằm trong `lib/<game>/rules.ts` dưới dạng hàm thuần trên một `State`, không phụ thuộc React hay boardgame.io.

#### Scenario: Nước không hợp lệ
- **WHEN** gọi một hành động không được phép
- **THEN** hàm trả về đúng object `State` cũ để nơi gọi nhận ra

### Requirement: Quyền đi ngoài lượt
Hành động của người không tới lượt MUST được khai trong `seats` (`seated`, `anyone`, `actor`, `also`), và ghế đi MUST lấy từ `playerID` chứ không từ tham số của nước.

#### Scenario: Nước chưa khai
- **WHEN** một máy trong phòng gửi nước khi không tới lượt ghế đó
- **THEN** nước bị bỏ

#### Scenario: Nước bấm cùng lúc
- **WHEN** nước nằm trong `seats.stale` tới muộn một nhịp cập nhật
- **THEN** máy chủ phòng vẫn nhận

### Requirement: Che thông tin theo ghế
Game có thông tin giấu MUST có `view` chỉ trả cho mỗi ghế phần ghế đó được biết; bài giấu thay bằng số âm giữ chỗ.

#### Scenario: Xem bài người khác
- **WHEN** máy khách nhận trạng thái ván
- **THEN** không có giá trị thật của bài hay vai chưa lộ của ghế khác

### Requirement: Đăng ký game mới
Thêm game SHALL chỉ cần ba lớp của game, một dòng trong `GAMES`, một dòng trong `GESTURES`, tên hộp đã dịch, bìa và cảnh nền, không phải sửa phần dùng chung.

#### Scenario: Thiếu khai báo
- **WHEN** một game trong `GAMES` thiếu thao tác, tên dịch hoặc cảnh nền
- **THEN** test thất bại
